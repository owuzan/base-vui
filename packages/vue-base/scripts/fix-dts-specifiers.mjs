// Rewrites relative specifiers in emitted declarations to fully specified `.js` paths,
// so the types resolve under `moduleResolution: node16 | nodenext` as well as `bundler`.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const distDir = resolve(dirname(fileURLToPath(import.meta.url)), '../dist')
const specifierPattern =
  /(\bfrom\s+|\bimport\s*\(\s*|\bimport\s+)(['"])(\.{1,2}\/[^'"]*|\.{1,2})\2/g

function* declarationFiles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) yield* declarationFiles(path)
    else if (entry.name.endsWith('.d.ts')) yield path
  }
}

function rewrite(file, specifier) {
  if (specifier.endsWith('.js')) return specifier
  const base = resolve(dirname(file), specifier)
  if (existsSync(`${base}.d.ts`)) return `${specifier}.js`
  if (existsSync(join(base, 'index.d.ts'))) return `${specifier.replace(/\/$/, '')}/index.js`
  throw new Error(`Cannot resolve "${specifier}" in ${file}`)
}

let changed = 0
for (const file of declarationFiles(distDir)) {
  const source = readFileSync(file, 'utf8')
  const output = source.replace(
    specifierPattern,
    (_, prefix, quote, specifier) => `${prefix}${quote}${rewrite(file, specifier)}${quote}`,
  )
  if (output !== source) {
    writeFileSync(file, output)
    changed++
  }
}
console.log(`fix-dts-specifiers: rewrote ${changed} declaration files`)
