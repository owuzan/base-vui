import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

// Renames the npm package, not the brand: `node scripts/rename-package.mjs @scope/new-name`.
// Rewrites imports, install commands, npm URLs, workspace dependencies and resolver aliases.
// The site name, the domain, the GitHub repo and prose such as `<code>name</code>` stay as
// they are: review `git grep <old-name>` afterwards for mentions that mean the package.
const next = process.argv[2]
if (!next) {
  console.error('Usage: node scripts/rename-package.mjs <new-package-name>')
  process.exit(1)
}
const manifest = 'packages/vue-base/package.json'
const current = JSON.parse(readFileSync(manifest, 'utf8')).name
const name = current.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')
const end = '(?![\\w.-])'
const rules = [
  [new RegExp(`((?:from |import\\()['"\`])${name}(?=['"\`/])`, 'g'), `$1${next}`],
  [new RegExp(`\\b((?:add|install|i) )${name}${end}`, 'g'), `$1${next}`],
  [new RegExp(`(npmjs\\.com/package/)${name}${end}`, 'g'), `$1${next}`],
  [
    new RegExp(`(['"])${name}(['"]\\s*:\\s*(?:\\[|"workspace:|fileURLToPath|\`))`, 'g'),
    `$1${next}$2`,
  ],
  [new RegExp(`(packageName: ')${name}'`, 'g'), `$1${next}'`],
  [new RegExp(`\\^${name}\\$`, 'g'), `^${next.replace(/\//g, '\\/')}$`],
]

const files = execFileSync('git', ['ls-files'], { encoding: 'utf8' })
  .split('\n')
  .filter((file) => /\.(json|md|ts|vue|mjs|ya?ml)$/.test(file) && file !== 'pnpm-lock.yaml')

let changed = 0
for (const file of files) {
  const text = readFileSync(file, 'utf8')
  if (!text.includes(current)) continue
  let result = rules.reduce(
    (out, [pattern, replacement]) => out.replace(pattern, replacement),
    text,
  )
  if (file === manifest) result = result.replace(`"name": "${current}"`, `"name": "${next}"`)
  if (result === text) continue
  writeFileSync(file, result)
  changed++
}
console.log(`Renamed ${current} -> ${next} in ${changed} files. Run pnpm install next.`)
