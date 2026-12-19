import { expect, test } from '../fixtures'

test.describe('TypeScript guide', () => {
  test('server HTML has the guide with highlighted code', async ({ request }) => {
    const html = await (await request.get('/guides/typescript')).text()
    expect(html).toContain('<h1 class="doc-title">TypeScript</h1>')
    expect(html).toContain('Data attribute constants')
    expect(html).toContain('class="shiki')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('the table of contents links to every section', async ({ visit, isMobile }) => {
    test.skip(isMobile, 'the table of contents is hidden on small screens')
    const page = await visit('/guides/typescript')
    for (const id of ['importing-types', 'generic-components', 'data-attributes']) {
      await expect(page.locator(`#${id}`)).toHaveCount(1)
      await expect(page.locator(`a[href="#${id}"]`).first()).toBeAttached()
    }
  })
})
