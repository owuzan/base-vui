// Renders the social preview image and the PNG/ICO icons into `public/` with Playwright.
// The outputs are committed; rerun with `node scripts/generate-images.mjs` after changing them.
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { chromium } from '@playwright/test'

const require = createRequire(import.meta.url)
// Fonts are inlined: a page set from a string may not load file URLs.
const fontUrl = (file) =>
  `data:font/woff2;base64,${readFileSync(require.resolve(file)).toString('base64')}`
const inter = fontUrl('@fontsource-variable/inter/files/inter-latin-wght-normal.woff2')
const mono = fontUrl(
  '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2',
)
const publicDir = new URL('../public/', import.meta.url)

const brand = '#1f5eff'
const mark = (size, back = '#8a8a8a', edge = '#fff') =>
  `<svg width="${size}" height="${size}" viewBox="0 0 20 20"><rect x="6.5" y="1.5" width="12" height="12" rx="3" fill="none" stroke="${back}" stroke-width="1.5"/><rect x="1.5" y="6.5" width="12" height="12" rx="3" fill="${brand}" stroke="${edge}" stroke-width="1.5"/></svg>`

const base = `
  @font-face { font-family: Inter; src: url(${inter}) format('woff2'); font-weight: 100 900; }
  @font-face { font-family: Mono; src: url(${mono}) format('woff2'); font-weight: 100 800; }
  * { margin: 0; box-sizing: border-box; }
  html, body { width: 100%; height: 100%; }
  body { font-family: Inter, sans-serif; -webkit-font-smoothing: antialiased; }
`

const og = `<style>${base}
  body {
    position: relative; overflow: hidden; color: #f5f5f5;
    background:
      radial-gradient(640px 420px at 88% 18%, rgb(31 94 255 / 0.38), transparent 70%),
      radial-gradient(520px 360px at 72% 100%, rgb(31 94 255 / 0.16), transparent 70%),
      #09090b;
  }
  .content { position: absolute; inset: 72px 80px; display: flex; flex-direction: column; }
  .brand { display: flex; align-items: center; gap: 14px; font-size: 30px; font-weight: 600; letter-spacing: -0.02em; }
  h1 { margin-top: 96px; max-width: 640px; font-size: 76px; line-height: 1.02; font-weight: 650; letter-spacing: -0.045em; }
  p { margin-top: 28px; max-width: 600px; font-size: 28px; line-height: 1.4; color: #a1a1aa; }
  .install { margin-top: auto; align-self: flex-start; padding: 14px 22px; border-radius: 12px; background: rgb(255 255 255 / 0.07); font: 500 24px Mono, monospace; color: #e4e4e7; }
  .install span { color: #71717a; }
  .popup { position: absolute; right: 80px; top: 172px; width: 340px; padding: 8px; border-radius: 16px; background: #18181b; box-shadow: 0 0 0 1px rgb(255 255 255 / 0.08), 0 30px 80px rgb(0 0 0 / 0.55); }
  .trigger { position: absolute; right: 80px; top: 100px; width: 340px; height: 56px; display: flex; align-items: center; justify-content: space-between; padding: 0 20px; border-radius: 12px; background: #18181b; box-shadow: 0 0 0 1px rgb(255 255 255 / 0.1); font-size: 22px; color: #e4e4e7; }
  .item { display: flex; align-items: center; justify-content: space-between; height: 52px; padding: 0 16px; border-radius: 10px; font-size: 22px; color: #d4d4d8; }
  .item.active { background: ${brand}; color: #fff; }
  .chev { width: 12px; height: 12px; border-right: 2.5px solid #71717a; border-bottom: 2.5px solid #71717a; transform: rotate(45deg) translateY(-3px); }
</style>
<div class="content">
  <div class="brand">${mark(40)} base-vui</div>
  <h1>Headless Vue&nbsp;3 components</h1>
  <p>Unstyled, accessible and server-rendered.<br />Base UI's API, in Vue.</p>
  <div class="install"><span>$</span> npm i base-vui-core</div>
</div>
<div class="trigger">Dialog <i class="chev"></i></div>
<div class="popup">
  <div class="item">Accordion</div>
  <div class="item active">Dialog <span>✓</span></div>
  <div class="item">Select</div>
  <div class="item">Toast</div>
  <div class="item">Tooltip</div>
</div>`

const icon = (padding) => `<style>${base}
  body { display: grid; place-items: center; background: #fff; }
  svg { width: ${100 - padding * 2}%; height: ${100 - padding * 2}%; }
</style>${mark(20, '#8a8a8a', '#fff')}`

const favicon = `<style>${base} body { background: transparent; } svg { width: 100%; height: 100%; }</style>${mark(20)}`

const browser = await chromium.launch()

async function render(html, width, height, transparent = false) {
  const page = await browser.newPage({ viewport: { width, height } })
  await page.setContent(html, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  const png = await page.screenshot({ type: 'png', omitBackground: transparent })
  await page.close()
  return png
}

/** An ICO file that embeds PNG images, supported by every browser that still asks for one. */
function ico(images) {
  const header = Buffer.alloc(6 + images.length * 16)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(images.length, 4)
  let offset = header.length
  images.forEach(({ size, png }, i) => {
    const entry = 6 + i * 16
    header.writeUInt8(size % 256, entry)
    header.writeUInt8(size % 256, entry + 1)
    header.writeUInt16LE(1, entry + 4)
    header.writeUInt16LE(32, entry + 6)
    header.writeUInt32LE(png.length, entry + 8)
    header.writeUInt32LE(offset, entry + 12)
    offset += png.length
  })
  return Buffer.concat([header, ...images.map((image) => image.png)])
}

const write = (name, data) => writeFileSync(new URL(name, publicDir), data)

write('og.png', await render(og, 1200, 630))
write('apple-touch-icon.png', await render(icon(18), 180, 180))
write('icon-192.png', await render(icon(18), 192, 192))
write('icon-512.png', await render(icon(18), 512, 512))
write(
  'favicon.ico',
  ico([
    { size: 16, png: await render(favicon, 16, 16, true) },
    { size: 32, png: await render(favicon, 32, 32, true) },
  ]),
)

await browser.close()
