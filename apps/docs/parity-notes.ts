import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'
import { parseParity } from './parity'
import type { ParityNote } from './app/types/parity'

const PARITY = fileURLToPath(new URL('../../packages/vue-base/docs/parity', import.meta.url))
const ID = 'virtual:parity-notes'
const RESOLVED = `\0${ID}`

function load() {
  const notes: Record<string, ParityNote[]> = {}
  for (const file of readdirSync(PARITY)
    .filter((name) => name.endsWith('.md'))
    .sort()) {
    const report = parseParity(file.replace(/\.md$/, ''), readFileSync(join(PARITY, file), 'utf8'))
    notes[report.slug] = report.notes
  }
  return notes
}

/**
 * `import notes from 'virtual:parity-notes'` maps every slug with a parity file to its N/A rows and
 * deliberate differences, without the counts `virtual:parity` carries, so doc pages stay small.
 */
export function parityNotesPlugin(): Plugin {
  return {
    name: 'base-vui:parity-notes',
    resolveId: (id) => (id === ID ? RESOLVED : undefined),
    load(id) {
      if (id !== RESOLVED) return
      for (const file of readdirSync(PARITY)) this.addWatchFile(join(PARITY, file))
      return `export default ${JSON.stringify(load())}`
    },
  }
}
