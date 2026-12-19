import { readdir, stat } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createJiti } from 'jiti'
import type { Plugin } from 'vite'
import { createChecker, type ComponentMeta, type PropertyMetaSchema } from 'vue-component-meta'
import type { ApiEvent, ApiPart, ApiProp } from '../app/types/api'
import { commonEvents, commonProps, type ComponentDocs, type PropDoc } from './shared'

const LIBRARY = fileURLToPath(new URL('../../../packages/vue-base', import.meta.url))
const COMPONENTS = join(LIBRARY, 'src/components')
const DESCRIPTIONS = fileURLToPath(new URL('descriptions', import.meta.url))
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

const descriptionFile = (component: string) => join(DESCRIPTIONS, `${component}.ts`)

// Uncached, so `nuxt dev` picks up edits to a descriptions file.
const jiti = createJiti(import.meta.url, { moduleCache: false, fsCache: false })

async function loadDescriptions(component: string) {
  const file = descriptionFile(component)
  if (!(await stat(file).catch(() => undefined))) {
    throw new Error(`[component-api] no descriptions for "${component}": create ${file}`)
  }
  return jiti.import<ComponentDocs>(file, { default: true })
}

type Library = Record<string, unknown>

const isComponent = (value: unknown): value is { __name?: string } =>
  !!value && typeof value === 'object' && ('setup' in value || 'render' in value)

/**
 * Where the parts of a component live at runtime: its namespace (`Select`, `OTPField`), or the
 * package itself for single-part components such as `Button` or `CSPProvider`.
 */
async function resolveScope(component: string) {
  const library: Library = await import('base-vui-core')
  const pascal = component.replace(/(^|-)(\w)/g, (_, __, char: string) => char.toUpperCase())
  const key = Object.keys(library).find((name) => name.toLowerCase() === pascal.toLowerCase())
  const value = key ? library[key] : undefined
  const namespaced = !!value && typeof value === 'object' && !isComponent(value)
  return {
    library,
    scope: namespaced ? (value as Library) : library,
    prefix: namespaced ? key : '',
  }
}

let vueFiles: Map<string, string> | undefined

async function findVueFile(name: string | undefined) {
  if (!vueFiles) {
    const files = await readdir(COMPONENTS, { recursive: true })
    vueFiles = new Map(
      files
        .filter((f) => f.endsWith('.vue'))
        .map((f) => [basename(f, '.vue'), join(COMPONENTS, f)]),
    )
  }
  return name ? vueFiles.get(name) : undefined
}

/** Parts in the order the component's `index.ts` exports them, with the file to read types from. */
async function listParts(component: string) {
  const index = join(COMPONENTS, component, 'index.ts')
  const { scope } = await resolveScope(component)
  const parts: { name: string; file: string; exportName: string }[] = []
  for (const name of getChecker().getExportNames(index)) {
    const value = scope[name]
    if (!isComponent(value)) continue
    // Re-exported SFCs are read from their file; wrapped parts (`export const Trigger = ...`) from
    // the index, through their declared type.
    const file = await findVueFile(value.__name)
    parts.push(
      file ? { name, file, exportName: 'default' } : { name, file: index, exportName: name },
    )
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

function rejectUnknown(
  component: string,
  part: string,
  kind: string,
  docs: Record<string, unknown> | undefined,
  known: { name: string }[],
) {
  const unknown = Object.keys(docs ?? {}).filter((name) => !known.some((k) => k.name === name))
  if (unknown.length) {
    throw new Error(`[component-api] ${component} ${part} describes unknown ${kind}: ${unknown}`)
  }
}

function toProps(component: string, part: string, meta: ComponentMeta, all: ComponentDocs) {
  const docs = all.props?.[part]
  rejectUnknown(component, part, 'props', docs, meta.props)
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
      } satisfies ApiProp
    })
}

function toEvents(component: string, part: string, meta: ComponentMeta, all: ComponentDocs) {
  const docs = all.events?.[part]
  rejectUnknown(component, part, 'events', docs, meta.events)
  return meta.events
    .filter((event) => !event.name.startsWith('update:'))
    .map((event) => {
      const description = docs?.[event.name] ?? commonEvents[event.name] ?? event.description
      if (!description) {
        throw new Error(`[component-api] ${component} ${part} @${event.name} has no description`)
      }
      return {
        name: eventName(event.name),
        type: eventType(event.type),
        description,
      } satisfies ApiEvent
    })
}

async function dataAttributes(component: string) {
  const { library, prefix } = await resolveScope(component)
  return (part: string) => {
    const read = (suffix: string) =>
      Object.values((library[`${prefix}${part}${suffix}`] as Record<string, string>) ?? {})
    return { dataAttributes: read('DataAttributes'), cssVariables: read('CssVariables') }
  }
}

const kebab = (name: string) =>
  name
    .replace(/([a-z\d])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase()

export async function extractApi(component: string): Promise<ApiPart[]> {
  const docs = await loadDescriptions(component)
  const parts = await listParts(component)
  const described = [docs.parts, docs.props, docs.events].flatMap((map) => Object.keys(map ?? {}))
  const unknown = described.filter((name) => !parts.some((p) => p.name === name))
  if (unknown.length) throw new Error(`[component-api] unknown ${component} parts: ${unknown}`)
  const attributes = await dataAttributes(component)
  return parts.map(({ name, file, exportName }) => {
    const meta = getChecker().getComponentMeta(file, exportName)
    const description = docs.parts[name]
    if (!description) throw new Error(`[component-api] ${component} ${name} has no description`)
    return {
      id: `api-${kebab(name)}`,
      name,
      description,
      props: toProps(component, name, meta, docs),
      events: toEvents(component, name, meta, docs),
      ...attributes(name),
    }
  })
}

/**
 * `import api from 'virtual:component-api/select'` gives the API reference of a component, read
 * from the library's prop and emit types at build time so the tables cannot drift from the source.
 * Prose comes from `descriptions/<slug>.ts`; the build fails when a part, prop or event has none.
 */
export function componentApiPlugin(): Plugin {
  return {
    name: 'docs-component-api',
    resolveId(id) {
      return id.startsWith(PREFIX) ? `\0${id}` : null
    },
    async load(id) {
      if (!id.startsWith(RESOLVED)) return null
      const component = id.slice(RESOLVED.length)
      this.addWatchFile(descriptionFile(component))
      for (const part of await listParts(component)) this.addWatchFile(part.file)
      return `export default ${JSON.stringify(await extractApi(component))}`
    },
  }
}
