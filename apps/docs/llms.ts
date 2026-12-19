import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runnerImport } from 'vite'
import { pageToMarkdown } from './markdown'
import { site } from './app/site'

const APP = fileURLToPath(new URL('app', import.meta.url))

/** The fields of a `DocEntry` from `app/utils/navigation.ts` this file reads. */
interface DocEntry {
  label: string
  description: string
  section: string
  to?: string
}

const SECTION_TITLES: Record<string, string> = {
  overview: 'Overview',
  guides: 'Guides',
  components: 'Components',
  utilities: 'Utilities',
}
const SECTION_ORDER = ['overview', 'guides', 'components', 'utilities']

/** `navigation.ts` uses `import.meta.glob` and the `~` alias, so it is loaded through Vite. */
async function loadDocPages() {
  const { module } = await runnerImport<{ docPages: DocEntry[] }>(
    join(APP, 'utils/navigation.ts'),
    { configFile: false, logLevel: 'silent', resolve: { alias: { '~': APP } } },
  )
  return module.docPages
}

/** `components/select.html` -> `components/select.md` */
const markdownFile = (htmlFile: string) => htmlFile.replace(/\.html$/, '.md')

/**
 * Writes a Markdown copy next to every prerendered doc page (`/components/select` ->
 * `/components/select.md`), then `llms.txt` (an index in the llmstxt.org format) and
 * `llms-full.txt` (every page in one file). `routes` maps a route to its prerendered HTML file.
 */
export async function writeLlmsFiles(
  publicDir: string,
  routes: Map<string, string>,
  siteUrl: string,
) {
  const markdown = new Map<string, string>()
  for (const [route, file] of [...routes].sort(([a], [b]) => a.localeCompare(b))) {
    const md = pageToMarkdown(readFileSync(join(publicDir, file), 'utf8'), `${siteUrl}${route}`)
    if (!md) continue
    writeFileSync(join(publicDir, markdownFile(file)), md)
    markdown.set(route, md)
  }

  const pages = (await loadDocPages()).filter(
    (page): page is DocEntry & { to: string } => !!page.to,
  )
  const missing = pages.filter((page) => !markdown.has(page.to))
  if (missing.length) {
    throw new Error(`No Markdown for ${missing.map((page) => page.to).join(', ')}`)
  }
  const sections = [
    ...SECTION_ORDER,
    ...new Set(pages.map((page) => page.section).filter((s) => !SECTION_ORDER.includes(s))),
  ]
    .map((section) => ({ section, pages: pages.filter((page) => page.section === section) }))
    .filter(({ pages }) => pages.length)

  const index = [
    `# ${site.name}`,
    `> ${site.description} Every component is headless, accessible and server-rendered, with the same parts, data attributes and CSS variables as Base UI for React, expressed with Vue conventions: \`v-model\`, slots, emits and \`as\` / \`as-child\` instead of \`render\`.`,
    `Each link below is the Markdown version of a documentation page. [llms-full.txt](${siteUrl}/llms-full.txt) has every page in one file. Install with \`pnpm add ${site.packageName}\`; the source is at ${site.github}.`,
    ...sections.map(({ section, pages }) =>
      [
        `## ${SECTION_TITLES[section] ?? section}`,
        '',
        ...pages.map((page) => `- [${page.label}](${siteUrl}${page.to}.md): ${page.description}`),
      ].join('\n'),
    ),
  ]
  writeFileSync(join(publicDir, 'llms.txt'), `${index.join('\n\n')}\n`)

  const full = [
    `# ${site.name}\n\n> ${site.description}`,
    ...sections.flatMap(({ pages }) =>
      pages.map(
        (page) => `<!-- Source: ${siteUrl}${page.to} -->\n\n${markdown.get(page.to)!.trim()}`,
      ),
    ),
  ]
  writeFileSync(join(publicDir, 'llms-full.txt'), `${full.join('\n\n---\n\n')}\n`)
}
