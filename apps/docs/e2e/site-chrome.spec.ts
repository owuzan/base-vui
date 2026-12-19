import { expect, test } from './fixtures'

test.describe('site header and footer', () => {
  test('the header links every docs section and marks the current one', async ({
    visit,
    isMobile,
  }) => {
    test.skip(isMobile, 'the header links move into the menu on small screens')
    const page = await visit('/components/select')
    const nav = page.getByRole('navigation', { name: 'Primary' })
    await expect(nav.getByRole('link', { name: 'Docs' })).toHaveAttribute(
      'href',
      '/guides/installation',
    )
    await expect(nav.getByRole('link', { name: 'Components' })).toHaveAttribute('data-active', '')
    await expect(nav.getByRole('link', { name: 'Guides' })).not.toHaveAttribute('data-active')
    await expect(nav.getByRole('link', { name: 'Utilities' })).toHaveAttribute(
      'href',
      /^\/utilities\//,
    )

    await nav.getByRole('link', { name: 'Guides' }).click()
    await expect(nav.getByRole('link', { name: 'Guides' })).toHaveAttribute('data-active', '')
    await expect(nav.getByRole('link', { name: 'Components' })).not.toHaveAttribute('data-active')
  })

  test('the landing page has a mobile menu with the docs and project links', async ({
    visit,
    press,
  }) => {
    const page = await visit('/')
    await page.setViewportSize({ width: 390, height: 844 })
    await press(page.getByRole('button', { name: 'Open navigation' }))
    const drawer = page.getByRole('dialog', { name: 'Navigation' })
    await expect(drawer.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
      'href',
      /github\.com/,
    )
    await expect(drawer.getByRole('link', { name: 'npm' })).toHaveAttribute('href', /npmjs\.com/)
    await press(drawer.getByRole('link', { name: 'Installation' }))
    await expect(page.getByRole('heading', { level: 1, name: 'Installation' })).toBeVisible()
  })

  test('doc pages end with the footer links and credits', async ({ visit }) => {
    const page = await visit('/guides/styling')
    const footer = page.locator('.site-footer')
    const nav = footer.getByRole('navigation', { name: 'Footer' })
    await expect(nav.getByRole('link', { name: 'Layering' })).toHaveAttribute(
      'href',
      '/guides/layering',
    )
    await expect(nav.getByRole('link', { name: 'MIT license' })).toHaveAttribute('href', /LICENSE$/)
    await expect(footer.getByRole('link', { name: 'Floating UI' })).toHaveAttribute(
      'href',
      'https://floating-ui.com',
    )
  })
})
