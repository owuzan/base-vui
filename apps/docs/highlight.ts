import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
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
      return `export default ${JSON.stringify({ code, lang: ext, html })}`
    },
  }
}
