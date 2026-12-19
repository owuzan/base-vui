import { DomUtils, parseDocument } from 'htmlparser2'

type Document = ReturnType<typeof parseDocument>
type Node = Document['children'][number]
type Element = Extract<Node, { attribs: Record<string, string> }>

/** Site chrome and interactive parts that have no meaning in a Markdown copy of a page. */
const SKIPPED_TAGS = new Set([
  'aside',
  'button',
  'input',
  'nav',
  'noscript',
  'script',
  'select',
  'style',
  'svg',
  'template',
  'textarea',
])
const SKIPPED_CLASSES = [
  'sr-only',
  'doc-links',
  'example-preview',
  'example-tabs',
  'code-block-copy',
  'scrollbar',
]
const HEADINGS = /^h([1-6])$/
const INLINE_TAGS = new Set([
  'a',
  'abbr',
  'b',
  'br',
  'code',
  'em',
  'i',
  'img',
  'kbd',
  'mark',
  'output',
  'small',
  'span',
  'strong',
  'sub',
  'sup',
  'time',
])

const classes = (el: Element) => (el.attribs.class ?? '').split(/\s+/)

function skipped(el: Element) {
  if (SKIPPED_TAGS.has(el.name)) return true
  if ('hidden' in el.attribs || 'data-markdown-ignore' in el.attribs) return true
  if (el.attribs['aria-hidden'] === 'true') return true
  const list = classes(el)
  return SKIPPED_CLASSES.some((name) => list.includes(name))
}

const isInline = (node: Node) =>
  DomUtils.isText(node) || (DomUtils.isTag(node) && INLINE_TAGS.has(node.name))

const collapse = (text: string) => text.replace(/\s+/g, ' ')

/** Wraps `text` in a code span whose fence is longer than any backtick run inside it. */
function codeSpan(text: string) {
  const value = collapse(text).trim()
  if (!value) return ''
  const longest = Math.max(0, ...(value.match(/`+/g) ?? []).map((run) => run.length))
  const fence = '`'.repeat(longest + 1)
  const pad = value.startsWith('`') || value.endsWith('`') ? ' ' : ''
  return `${fence}${pad}${value}${pad}${fence}`
}

function codeFence(code: string, lang = '') {
  const longest = Math.max(2, ...(code.match(/`{3,}/g) ?? []).map((run) => run.length))
  const fence = '`'.repeat(longest + 1)
  return `${fence}${lang}\n${code.replace(/\n+$/, '')}\n${fence}`
}

interface Context {
  /** Absolute URL of the page, used to resolve relative links. */
  url: string
}

function resolveHref(href: string, ctx: Context) {
  if (href.startsWith('#')) return `${ctx.url}${href}`
  try {
    return new URL(href, ctx.url).href
  } catch {
    return href
  }
}

function inline(nodes: Node[], ctx: Context): string {
  // Two code spans in a row would read as one longer fence.
  return nodes.reduce((text, node) => {
    const next = inlineNode(node, ctx)
    return text + (text.endsWith('`') && next.startsWith('`') ? ' ' : '') + next
  }, '')
}

function inlineNode(node: Node, ctx: Context): string {
  if (DomUtils.isText(node)) return collapse(node.data).replace(/([*\\])/g, '\\$1')
  if (!DomUtils.isTag(node) || skipped(node)) return ''
  switch (node.name) {
    case 'br':
      return '\n'
    case 'code':
    case 'kbd':
      return codeSpan(DomUtils.textContent(node))
    case 'strong':
    case 'b':
      return wrap(inline(node.children, ctx), '**')
    case 'em':
    case 'i':
      return wrap(inline(node.children, ctx), '_')
    case 'img': {
      const alt = node.attribs.alt ?? ''
      return node.attribs.src ? `![${alt}](${resolveHref(node.attribs.src, ctx)})` : ''
    }
    case 'a': {
      const text = inline(node.children, ctx).trim() || node.attribs['aria-label'] || ''
      const href = node.attribs.href
      return href && text ? `[${text}](${resolveHref(href, ctx)})` : text
    }
    default:
      return inline(node.children, ctx)
  }
}

function wrap(text: string, mark: string) {
  const value = text.trim()
  return value ? `${mark}${value}${mark}` : ''
}

const cleanInline = (text: string) =>
  text
    .split('\n')
    .map((line) => line.replace(/ {2,}/g, ' ').trim())
    .join('\n')
    .trim()

const tableCell = (text: string) => cleanInline(text).replace(/\n/g, ' ').replace(/\|/g, '\\|')

function table(rows: string[][]) {
  const width = Math.max(...rows.map((row) => row.length))
  const line = (row: string[]) =>
    `| ${Array.from({ length: width }, (_, i) => row[i] ?? '').join(' | ')} |`
  return [line(rows[0]!), line(Array(width).fill('---')), ...rows.slice(1).map(line)].join('\n')
}

function htmlTable(el: Element, ctx: Context) {
  const rows = DomUtils.findAll((node) => node.name === 'tr', el.children).map((tr) =>
    tr.children
      .filter(
        (cell): cell is Element =>
          DomUtils.isTag(cell) && /^t[hd]$/.test(cell.name) && !skipped(cell),
      )
      .map((cell) => tableCell(inline(cell.children, ctx))),
  )
  return rows.length ? table(rows) : ''
}

/** The data attributes and CSS variables of an API part become one table, a row per kind. */
function attributeTable(el: Element) {
  const rows: string[][] = [['Kind', 'Names']]
  let kind = ''
  for (const child of el.children) {
    if (!DomUtils.isTag(child)) continue
    if (child.name === 'dt') kind = collapse(DomUtils.textContent(child)).trim()
    if (child.name === 'dd') {
      const names = DomUtils.findAll((node) => node.name === 'code', child.children)
      rows.push([
        kind,
        tableCell(names.map((code) => codeSpan(DomUtils.textContent(code))).join(', ')),
      ])
    }
  }
  return rows.length > 1 ? table(rows) : ''
}

function definitionList(el: Element, ctx: Context) {
  const out: string[] = []
  for (const child of el.children) {
    if (!DomUtils.isTag(child)) continue
    const text = cleanInline(inline(child.children, ctx))
    if (child.name === 'dt') out.push(`**${text}**`)
    if (child.name === 'dd') out.push(text)
  }
  return out.join('\n\n')
}

function list(el: Element, ctx: Context) {
  const ordered = el.name === 'ol'
  let index = 0
  return el.children
    .filter((child): child is Element => DomUtils.isTag(child) && child.name === 'li')
    .map((li) => {
      const marker = ordered ? `${++index}. ` : '- '
      const body = blocks(li.children, ctx).join('\n\n')
      const indent = ' '.repeat(marker.length)
      return marker + body.replace(/\n(?=.)/g, `\n${indent}`)
    })
    .join('\n')
}

function codeBlock(el: Element) {
  const pre = DomUtils.findOne((node) => node.name === 'pre', el.children)
  if (!pre) return ''
  return codeFence(DomUtils.textContent(pre), el.attribs['data-lang'] ?? '')
}

function block(el: Element, ctx: Context): string[] {
  const heading = HEADINGS.exec(el.name)
  if (heading) {
    const text = cleanInline(collapse(DomUtils.textContent(el)))
    return text ? [`${'#'.repeat(Number(heading[1]))} ${text}`] : []
  }
  if (classes(el).includes('code-block')) return [codeBlock(el)]
  if (classes(el).includes('api-attributes')) return [attributeTable(el)]
  switch (el.name) {
    case 'p':
      return [cleanInline(inline(el.children, ctx))]
    case 'pre':
      return [codeFence(DomUtils.textContent(el))]
    case 'ul':
    case 'ol':
      return [list(el, ctx)]
    case 'table':
      return [htmlTable(el, ctx)]
    case 'dl':
      return [definitionList(el, ctx)]
    case 'blockquote':
      return [blocks(el.children, ctx).join('\n\n').replace(/^/gm, '> ').replace(/^> $/gm, '>')]
    case 'hr':
      return []
    default:
      return blocks(el.children, ctx)
  }
}

/** Converts sibling nodes into Markdown blocks; runs of inline content become paragraphs. */
function blocks(nodes: Node[], ctx: Context): string[] {
  const out: string[] = []
  let run: Node[] = []
  const flush = () => {
    const text = cleanInline(inline(run, ctx))
    if (text) out.push(text)
    run = []
  }
  for (const node of nodes) {
    // Comments (Vue's fragment and v-if markers) must not split a paragraph.
    if (DomUtils.isComment(node) || (DomUtils.isTag(node) && skipped(node))) continue
    if (isInline(node)) {
      run.push(node)
      continue
    }
    flush()
    if (DomUtils.isTag(node)) out.push(...block(node, ctx).filter(Boolean))
  }
  flush()
  return out
}

const byClass = (root: Node[], name: string) =>
  DomUtils.findOne((node) => classes(node).includes(name), root)

/**
 * Converts the article of a prerendered doc page into Markdown: the title, the lead sentence and
 * the content, with code blocks, example captions and API tables. Returns `undefined` for pages
 * that are not doc pages.
 */
export function pageToMarkdown(html: string, url: string): string | undefined {
  const document = parseDocument(html)
  const article = byClass(document.children, 'doc')
  if (!article || article.name !== 'article') return
  const ctx = { url }
  const title = byClass(article.children, 'doc-title')
  const description = byClass(article.children, 'doc-description')
  const content = byClass(article.children, 'doc-content')
  const parts = [
    title ? `# ${cleanInline(collapse(DomUtils.textContent(title)))}` : '',
    description ? cleanInline(inline(description.children, ctx)) : '',
    ...(content ? blocks(content.children, ctx) : []),
  ]
  return `${parts.filter(Boolean).join('\n\n')}\n`
}
