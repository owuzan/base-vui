import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'
import type { ParityData, ParityReport } from './app/types/parity'

const LIBRARY = fileURLToPath(new URL('../../packages/vue-base', import.meta.url))
const PARITY = join(LIBRARY, 'docs/parity')
const ID = 'virtual:parity'
const RESOLVED = `\0${ID}`

const cells = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim().replace(/\\\|/g, '|'))

const plain = (text: string) => text.replace(/\*\*/g, '').trim()

const column = (header: string[], row: string[], name: string) =>
  plain(row[header.indexOf(name)] ?? '')

const stripStatus = (text: string) => text.replace(/^N\/A\s*:?\s*/, '')

const sentence = (text: string) => {
  const trimmed = text.trim().replace(/[.\s]+$/, '')
  return trimmed ? `${trimmed[0]!.toUpperCase()}${trimmed.slice(1)}.` : ''
}

/** Counts the rows of every table in a parity file by their status column and keeps the N/A ones. */
export function parseParity(slug: string, markdown: string): ParityReport {
  const report: ParityReport = {
    slug,
    rows: 0,
    done: 0,
    implemented: 0,
    notApplicable: 0,
    notes: [],
  }
  let header: string[] | undefined
  for (const line of markdown.split('\n')) {
    if (!line.trimStart().startsWith('|')) {
      header = undefined
      continue
    }
    const row = cells(line)
    if (!header) {
      header = row.map((cell) => cell.toLowerCase())
      continue
    }
    if (row.every((cell) => /^:?-+:?$/.test(cell))) continue
    const statusIndex = header.indexOf('status')
    if (statusIndex < 0) continue
    const status = row[statusIndex] ?? ''
    report.rows++
    if (/^done/i.test(status)) report.done++
    else if (/^implemented/i.test(status)) report.implemented++
    else if (/^N\/A/.test(status)) {
      report.notApplicable++
      const reason = status.replace(/^N\/A\s*[:(]?\s*/, '').replace(/\)$/, '')
      report.notes.push({
        kind: 'n/a',
        item: plain(row[0] ?? ''),
        reason: sentence(reason || stripStatus(column(header, row, 'base-vui'))),
      })
    } else if (/^deviation/i.test(status)) {
      report.notes.push({
        kind: 'deviation',
        item: plain(row[0] ?? ''),
        reason: sentence(
          `Base UI ${column(header, row, 'base ui')}; base-vui ${column(header, row, 'base-vui')}`,
        ),
      })
    }
  }
  return report
}

function load(): ParityData {
  const pkg = JSON.parse(readFileSync(join(LIBRARY, 'package.json'), 'utf8')) as {
    version: string
    peerDependencies: Record<string, string>
    dependencies: Record<string, string>
  }
  const reports = readdirSync(PARITY)
    .filter((file) => file.endsWith('.md'))
    .sort()
    .map((file) => parseParity(file.replace(/\.md$/, ''), readFileSync(join(PARITY, file), 'utf8')))
  return {
    version: pkg.version,
    peerDependencies: pkg.peerDependencies,
    dependencies: pkg.dependencies,
    reports,
  }
}

/**
 * `import parity from 'virtual:parity'` gives the parity counts of every component, read from
 * `packages/vue-base/docs/parity/*.md` at build time, and the package version and dependencies.
 */
export function parityPlugin(): Plugin {
  return {
    name: 'base-vui:parity',
    resolveId: (id) => (id === ID ? RESOLVED : undefined),
    load(id) {
      if (id !== RESOLVED) return
      this.addWatchFile(PARITY)
      this.addWatchFile(join(LIBRARY, 'package.json'))
      for (const file of readdirSync(PARITY)) this.addWatchFile(join(PARITY, file))
      return `export default ${JSON.stringify(load())}`
    },
  }
}
