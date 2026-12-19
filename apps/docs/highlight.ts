import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import postcss, { type AtRule, type Rule } from 'postcss'
import { format } from 'prettier'
import { createHighlighter, type Highlighter } from 'shiki'
import type { Plugin } from 'vite'

const QUERY = '?highlight'
const PREFIX = '\0docs-highlight:'
const SUFFIX = '.highlight.js'
const LANGS = ['vue', 'ts', 'js', 'css', 'sh', 'json', 'html']
const THEMES = { light: 'github-light', dark: 'vesper' } as const

let highlighter: Promise<Highlighter> | undefined

function getHighlighter() {
  highlighter ??= createHighlighter({ themes: Object.values(THEMES), langs: LANGS })
  return highlighter
}

export async function highlight(code: string, lang: string) {
  const shiki = await getHighlighter()
  return shiki.codeToHtml(code, { lang, themes: THEMES, defaultColor: false })
}

const STYLESHEETS = ['ui.css', 'docs.css'].map((name) =>
  fileURLToPath(new URL(`app/assets/css/${name}`, import.meta.url)),
)
const CLASS_ATTR = /\bclass="([^"]+)"/g
const VARIANT_ATTR = /\[(data-(?:variant|size|shape))='([^']+)'\]/g

/**
 * The rules from the site stylesheets that style a demo: every selector must only use classes
 * the demo renders, and variant attributes such as `[data-variant='primary']` it sets.
 */
async function demoStyles(source: string) {
  const classes = new Set(
    [...source.matchAll(CLASS_ATTR)].flatMap(([, list]) => list!.split(/\s+/)),
  )
  const matches = (selector: string) => {
    if (selector.includes(':root')) return false
    const used = [...selector.matchAll(/\.([\w-]+)/g)].map(([, name]) => name!)
    if (!used.length || !used.every((name) => classes.has(name))) return false
    return [...selector.matchAll(VARIANT_ATTR)].every(([, attr, value]) =>
      source.includes(`${attr}="${value}"`),
    )
  }
  const out = postcss.root()
  for (const file of STYLESHEETS) {
    const sheet = postcss.parse(await readFile(file, 'utf8'))
    sheet.walkRules((rule: Rule) => {
      const selectors = rule.selectors.filter(matches)
      if (!selectors.length) return
      const copy = rule.clone({ selectors })
      const media = rule.parent?.type === 'atrule' ? (rule.parent as AtRule) : undefined
      if (!media) return void out.append(copy)
      const last = out.last
      if (last?.type === 'atrule' && last.params === media.params) last.append(copy)
      else out.append(media.clone({ nodes: [copy] }))
    })
  }
  out.walkComments((comment) => void comment.remove())
  return out.nodes.length ? format(out.toString(), { parser: 'css', singleQuote: true }) : ''
}

const FENCE = /^```(\w+)\s+([\w-]+)\n([\s\S]*?)^```$/gm

async function highlightSnippets(source: string) {
  const snippets: Record<string, { code: string; lang: string; html: string }> = {}
  for (const [, lang, name, body] of source.matchAll(FENCE)) {
    const code = body!.replace(/\n$/, '')
    snippets[name!] = { code, lang: lang!, html: await highlight(code, lang!) }
  }
  return snippets
}

/**
 * `import x from './Demo.vue?highlight'` gives `{ code, lang, html }` for the file, and
 * `import s from './page.md?highlight'` gives one entry per fenced block named after its language
 * (```` ```ts usage ````). Highlighting runs at build time, so Shiki never reaches the browser.
 * Vue files also get `css`: the site styles their template uses.
 */
export function highlightPlugin(): Plugin {
  return {
    name: 'docs-highlight',
    enforce: 'pre',
    async resolveId(id, importer) {
      if (!id.endsWith(QUERY)) return null
      const resolved = await this.resolve(id.slice(0, -QUERY.length), importer, { skipSelf: true })
      return resolved ? `${PREFIX}${resolved.id}${SUFFIX}` : null
    },
    async load(id) {
      if (!id.startsWith(PREFIX)) return null
      const file = id.slice(PREFIX.length, -SUFFIX.length)
      this.addWatchFile(file)
      const source = await readFile(file, 'utf8')
      const ext = extname(file).slice(1)
      if (ext === 'md') return `export default ${JSON.stringify(await highlightSnippets(source))}`
      const code = source.trimEnd()
      const html = await highlight(code, ext)
      const snippet: Record<string, unknown> = { code, lang: ext, html }
      if (ext === 'vue') {
        for (const sheet of STYLESHEETS) this.addWatchFile(sheet)
        const css = (await demoStyles(source)).trimEnd()
        if (css) snippet.css = { code: css, lang: 'css', html: await highlight(css, 'css') }
      }
      return `export default ${JSON.stringify(snippet)}`
    },
  }
}
