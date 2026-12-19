import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../.output/public', import.meta.url))
const port = Number(process.argv[2] ?? 6201)
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
}

function resolve(url) {
  const path = normalize(decodeURIComponent(new URL(url, 'http://x').pathname)).replace(
    /^(\.\.[/\\])+/,
    '',
  )
  const file = join(root, path)
  if (existsSync(file) && statSync(file).isFile()) return file
  if (existsSync(join(file, 'index.html'))) return join(file, 'index.html')
  if (existsSync(`${file}.html`)) return `${file}.html`
  return null
}

// Serves the prerendered site like Cloudflare Pages: clean URLs and 404.html for unknown paths.
createServer((req, res) => {
  const file = resolve(req.url ?? '/')
  const target = file ?? join(root, '404.html')
  res.writeHead(file ? 200 : 404, {
    'content-type': types[extname(target)] ?? 'application/octet-stream',
  })
  createReadStream(target).pipe(res)
}).listen(port, () => console.log(`Serving ${root} on http://localhost:${port}`))
