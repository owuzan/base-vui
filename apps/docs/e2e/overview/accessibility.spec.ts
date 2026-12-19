import { expect, test } from '../fixtures'

test.describe('Accessibility page', () => {
  test('server HTML has every section and highlighted code', async ({ request }) => {
    const html = await (await request.get('/overview/accessibility')).text()
    expect(html).toContain('<h1 class="doc-title">Accessibility</h1>')
    for (const heading of [
      'Keyboard navigation',
      'Focus management',
      'Labels and descriptions',
      'Form errors',
      'What you own',
      'How it is tested',
    ]) {
      expect(html).toContain(heading)
    }
    expect(html).toContain('class="shiki')
  })

  test('links to the guides it mentions and is listed in the sidebar', async ({ visit }) => {
    const page = await visit('/overview/accessibility')
    const article = page.locator('article')
    await expect(article.getByRole('link', { name: 'Direction Provider' })).toHaveAttribute(
      'href',
      '/utilities/direction-provider',
    )
    await expect(article.getByRole('link', { name: 'Form', exact: true })).toHaveAttribute(
      'href',
      '/components/form',
    )
    const sidebar = page.locator('.shell-sidebar')
    if (await sidebar.isVisible()) {
      await expect(sidebar.getByRole('link', { name: 'Accessibility' })).toHaveAttribute(
        'aria-current',
        'page',
      )
    }
  })
})
