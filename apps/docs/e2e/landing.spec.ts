import { expect, test } from './fixtures'

test.describe('landing page', () => {
  test('server HTML has the hero, the demo and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/')).text()
    expect(html.match(/<h1\b/g)).toHaveLength(1)
    expect(html).toContain('Base UI, for Vue.')
    expect(html).toContain('role="switch"')
    expect(html).toContain('Volume')
    expect(html).not.toContain('role="menu"')
  })

  test('links to the docs, GitHub and Base UI', async ({ visit }) => {
    const page = await visit('/')
    const hero = page.locator('.home-hero')
    await expect(hero.getByRole('link', { name: 'Get started' })).toHaveAttribute(
      'href',
      '/guides/installation',
    )
    await expect(hero.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', /github\.com/)
    await expect(hero.getByRole('link', { name: 'Base UI' })).toHaveAttribute(
      'href',
      'https://base-ui.com',
    )
    await expect(page.getByRole('link', { name: 'Browse components' })).toHaveAttribute(
      'href',
      '/components',
    )
    const footer = page.getByRole('navigation', { name: 'Footer' })
    await expect(footer.getByRole('link', { name: 'All components' })).toHaveAttribute(
      'href',
      '/components',
    )
    await expect(footer.getByRole('link', { name: 'SSR and Nuxt' })).toHaveAttribute(
      'href',
      '/guides/ssr-and-nuxt',
    )
    await expect(footer.getByRole('link', { name: 'Issues' })).toHaveAttribute(
      'href',
      /github\.com\/.+\/issues$/,
    )
  })

  test('the switch shows its state attribute', async ({ visit, press }) => {
    const page = await visit('/')
    const sound = page.getByRole('switch', { name: 'Email alerts' })
    const attr = page.getByTestId('switch-attr')
    await expect(sound).toBeChecked()
    await expect(attr).toContainText('[data-checked]')
    await press(sound)
    await expect(sound).not.toBeChecked()
    await expect(attr).toContainText('[data-unchecked]')
  })

  test('the menu picks a sort order', async ({ visit, press }) => {
    const page = await visit('/')
    const trigger = page.getByRole('button', { name: 'Sort by Newest' })
    await press(trigger)
    await expect(trigger).toHaveAttribute('data-popup-open', '')
    await press(page.getByRole('menuitemradio', { name: 'Popular' }))
    await expect(page.getByRole('menu')).toBeHidden()
    await expect(page.getByRole('button', { name: 'Sort by Popular' })).toBeVisible()
  })

  test('the slider moves with the keyboard', async ({ visit, isMobile }) => {
    test.skip(isMobile, 'no keyboard on touch devices')
    const page = await visit('/')
    const volume = page.getByRole('slider', { name: 'Volume' })
    await volume.focus()
    await page.keyboard.press('ArrowRight')
    await expect(volume).toHaveAttribute('aria-valuenow', '65')
    await page.keyboard.press('Home')
    await expect(volume).toHaveAttribute('aria-valuenow', '0')
  })

  test('the install command can be copied', async ({ visit, press, browserName }) => {
    test.skip(browserName !== 'chromium', 'clipboard permissions are Chromium only')
    const page = await visit('/')
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
    await press(page.getByRole('button', { name: 'Copy install command' }))
    await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('pnpm add base-vui-core')
  })
})
