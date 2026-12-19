import { readdir, readFile } from 'node:fs/promises'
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

/**
 * Escapes text the way browsers serialize `innerHTML`. Vue re-sets a `v-html` whose server markup
 * differs from the DOM's during hydration, which repaints every code block and delays LCP.
 */
const browserSerialized = (html: string) =>
  html.replace(
    /(<[^>]*>)|([^<]+)/g,
    (_, tag: string | undefined, text: string | undefined) =>
      tag ??
      text!.replaceAll('&#x3C;', '&lt;').replaceAll('&#x26;', '&amp;').replaceAll('>', '&gt;'),
  )

export async function highlight(code: string, lang: string) {
  const shiki = await getHighlighter()
  return browserSerialized(
    shiki.codeToHtml(code, {
      lang,
      themes: THEMES,
      defaultColor: false,
      // Vesper's translucent comment gray falls below 4.5:1 on the dark code background.
      colorReplacements: { [THEMES.dark]: { '#8b8b8b94': '#8b8b8b' } },
    }),
  )
}

const CSS_DIR = fileURLToPath(new URL('app/assets/css/', import.meta.url))

/** The stylesheets demos are styled with, in the order the site loads them. */
async function stylesheets() {
  const pages = (await readdir(`${CSS_DIR}components`)).filter((f) => f.endsWith('.css')).sort()
  return ['ui.css', ...pages.map((file) => `components/${file}`), 'docs.css'].map(
    (file) => CSS_DIR + file,
  )
}
const CLASS_ATTR = /\bclass="([^"]+)"/g
const VARIANT_ATTR = /\[(data-(?:variant|size|shape))='([^']+)'\]/g

/**
 * The rules from the site stylesheets that style a demo: every selector must only use classes
 * the demo renders, and variant attributes such as `[data-variant='primary']` it sets. The
 * `@keyframes` those rules animate with are appended.
 */
async function demoStyles(source: string, files: string[]) {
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
  const keyframes = new Map<string, AtRule>()
  for (const file of files) {
    const sheet = postcss.parse(await readFile(file, 'utf8'))
    sheet.walkAtRules('keyframes', (rule) => void keyframes.set(rule.params, rule))
    sheet.walkRules((rule: Rule) => {
      if (rule.parent?.type === 'atrule' && (rule.parent as AtRule).name === 'keyframes') return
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
  const animations = new Set<string>()
  out.walkDecls(/^animation(-name)?$/, (decl) => {
    for (const token of decl.value.split(/[\s,]+/)) if (keyframes.has(token)) animations.add(token)
  })
  for (const name of animations) out.append(keyframes.get(name)!.clone())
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
        const sheets = await stylesheets()
        for (const sheet of sheets) this.addWatchFile(sheet)
        const css = (await demoStyles(source, sheets)).trimEnd()
        if (css) snippet.css = { code: css, lang: 'css', html: await highlight(css, 'css') }
      }
      return `export default ${JSON.stringify(snippet)}`
    },
  }
}
