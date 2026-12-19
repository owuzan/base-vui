import { readFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'
import { createChecker, type ComponentMeta, type PropertyMetaSchema } from 'vue-component-meta'
import type { ApiEvent, ApiPart, ApiProp } from '../app/types/api'
import { commonEvents, commonProps, components, type PropDoc } from './descriptions'

const LIBRARY = fileURLToPath(new URL('../../../packages/vue-base', import.meta.url))
const COMPONENTS = join(LIBRARY, 'src/components')
const PREFIX = 'virtual:component-api/'
const RESOLVED = `\0${PREFIX}`

let checker: ReturnType<typeof createChecker> | undefined

function getChecker() {
  checker ??= createChecker(join(LIBRARY, 'tsconfig.json'), {
    forceUseTs: true,
    printer: { newLine: 1 },
  })
  return checker
}

const EXPORT_DEFAULT = /export \{ default as (\w+) \} from '(\.\/\w+\.vue)'/g
const EXPORT_NAMED = /export \{ (\w+) \} from '(\.\.\/[\w-]+)'/g

/** Parts in the order the component's `index.ts` exports them. */
async function listParts(component: string) {
  const dir = join(COMPONENTS, component)
  const source = await readFile(join(dir, 'index.ts'), 'utf8')
  const parts: { name: string; file: string }[] = []
  for (const [, name, file] of source.matchAll(EXPORT_DEFAULT)) {
    parts.push({ name: name!, file: resolve(dir, file!) })
  }
  for (const [, name, from] of source.matchAll(EXPORT_NAMED)) {
    const target = resolve(dir, from!)
    const index = await readFile(join(target, 'index.ts'), 'utf8')
    const match = [...index.matchAll(EXPORT_DEFAULT)].find(([, exported]) => exported === name)
    if (match) parts.push({ name: name!, file: resolve(target, match[2]!) })
  }
  return parts
}

const quote = (value: string) => value.replace(/^"(.*)"$/, "'$1'")

function formatType(type: string, schema: PropertyMetaSchema) {
  const members =
    typeof schema === 'object' && schema.kind === 'enum'
      ? schema.schema?.filter((member) => member !== 'undefined')
      : undefined
  const simple =
    members?.length &&
    members.length <= 8 &&
    members.every((member) => typeof member === 'string' && member.length < 60)
  const text = simple ? (members as string[]).join(' | ') : type.replace(/ \| undefined$/, '')
  return text.replace(/"([^"]*)"/g, "'$1'").replace(/, \w+ \| null>/g, '>')
}

function eventName(name: string) {
  return `@${name.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`)}`
}

function eventType(type: string) {
  return `(${type.replace(/^\[(.*)\]$/, '$1')}) => void`
}

function describe(
  component: string,
  part: string,
  name: string,
  own: string,
  docs: Record<string, PropDoc> | undefined,
) {
  const doc = docs?.[name] ?? commonProps[name]
  const description = (typeof doc === 'string' ? doc : doc?.description) || own
  if (!description) {
    throw new Error(`[component-api] ${component} ${part}.${name} has no description`)
  }
  return { description, doc: typeof doc === 'string' ? undefined : doc }
}

function toProps(component: string, part: string, meta: ComponentMeta): ApiProp[] {
  const docs = components[component]?.props?.[part]
  return meta.props
    .filter((prop) => !prop.global)
    .map((prop) => {
      const { description, doc } = describe(component, part, prop.name, prop.description, docs)
      const type = doc?.type ?? formatType(prop.type, prop.schema)
      const fallback =
        prop.default && prop.default !== 'undefined'
          ? quote(prop.default)
          : type === 'boolean'
            ? 'false'
            : undefined
      return {
        name: prop.name,
        type,
        default: doc?.default ?? fallback,
        description,
      }
    })
}

function toEvents(component: string, part: string, meta: ComponentMeta): ApiEvent[] {
  const docs = components[component]?.events?.[part]
  return meta.events
    .filter((event) => !event.name.startsWith('update:'))
    .map((event) => {
      const description = docs?.[event.name] ?? commonEvents[event.name] ?? event.description
      if (!description) {
        throw new Error(`[component-api] ${component} ${part} @${event.name} has no description`)
      }
      return { name: eventName(event.name), type: eventType(event.type), description }
    })
}

async function dataAttributes(component: string) {
  const library: Record<string, unknown> = await import('@owuzan/vue-base')
  const namespace = component.replace(/(^|-)(\w)/g, (_, __, char: string) => char.toUpperCase())
  return (part: string) => {
    const read = (suffix: string) =>
      Object.values((library[`${namespace}${part}${suffix}`] as Record<string, string>) ?? {})
    return { dataAttributes: read('DataAttributes'), cssVariables: read('CssVariables') }
  }
}

export async function extractApi(component: string): Promise<ApiPart[]> {
  const docs = components[component]
  if (!docs) throw new Error(`[component-api] no descriptions for "${component}"`)
  const parts = await listParts(component)
  const unknown = Object.keys(docs.parts).filter((name) => !parts.some((p) => p.name === name))
  if (unknown.length) throw new Error(`[component-api] unknown ${component} parts: ${unknown}`)
  const attributes = await dataAttributes(component)
  return parts.map(({ name, file }) => {
    const meta = getChecker().getComponentMeta(file)
    const description = docs.parts[name]
    if (!description) throw new Error(`[component-api] ${component} ${name} has no description`)
    return {
      id: `api-${name.replace(/[A-Z]/g, (char, index) => (index ? '-' : '') + char.toLowerCase())}`,
      name,
      description,
      props: toProps(component, name, meta),
      events: toEvents(component, name, meta),
      ...attributes(name),
    }
  })
}

/**
 * `import api from 'virtual:component-api/select'` gives the API reference of a component, read
 * from the library's prop and emit types at build time so the tables cannot drift from the source.
 */
export function componentApiPlugin(): Plugin {
  const root = dirname(fileURLToPath(import.meta.url))
  return {
    name: 'docs-component-api',
    resolveId(id) {
      return id.startsWith(PREFIX) ? `\0${id}` : null
    },
    async load(id) {
      if (!id.startsWith(RESOLVED)) return null
      const component = id.slice(RESOLVED.length)
      this.addWatchFile(join(root, 'descriptions.ts'))
      for (const part of await listParts(component)) this.addWatchFile(part.file)
      return `export default ${JSON.stringify(await extractApi(component))}`
    },
  }
}
