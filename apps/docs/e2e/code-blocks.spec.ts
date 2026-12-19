import { expect, test } from './fixtures'

// A code block whose server markup differs from the browser's serialization is re-rendered on
// hydration, which repaints the page's largest element and delays LCP.
test('hydration keeps the server-rendered code blocks', async ({ page, visit }) => {
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      ;(window as unknown as { serverBlocks: Element[] }).serverBlocks = [
        ...document.querySelectorAll('pre.shiki'),
      ]
    })
  })
  for (const path of ['/', '/components/select', '/guides/styling']) {
    await visit(path)
    const { total, replaced } = await page.evaluate(() => {
      const blocks = (window as unknown as { serverBlocks: Element[] }).serverBlocks
      return { total: blocks.length, replaced: blocks.filter((block) => !block.isConnected).length }
    })
    expect(total, path).toBeGreaterThan(0)
    expect(replaced, path).toBe(0)
  }
})
