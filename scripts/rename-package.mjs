import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

// Renames the published package everywhere: `node scripts/rename-package.mjs @scope/new-name`.
const next = process.argv[2]
if (!next) {
  console.error('Usage: node scripts/rename-package.mjs <new-package-name>')
  process.exit(1)
}
const current = JSON.parse(readFileSync('packages/vue-base/package.json', 'utf8')).name
const files = execFileSync('git', ['ls-files'], { encoding: 'utf8' })
  .split('\n')
  .filter((file) => /\.(json|md|ts|vue|mjs|ya?ml)$/.test(file) && file !== 'pnpm-lock.yaml')

let changed = 0
for (const file of files) {
  const text = readFileSync(file, 'utf8')
  if (!text.includes(current)) continue
  writeFileSync(file, text.split(current).join(next))
  changed++
}
console.log(`Renamed ${current} -> ${next} in ${changed} files. Run pnpm install next.`)
