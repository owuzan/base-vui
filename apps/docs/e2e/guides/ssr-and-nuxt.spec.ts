import { expect, test } from '../fixtures'

test.describe('SSR and Nuxt page', () => {
  test('server HTML has the content, closed popups and server-ready values', async ({
    request,
  }) => {
    const html = await (await request.get('/guides/ssr-and-nuxt')).text()
    expect(html).toContain('<h1 class="doc-title">SSR and Nuxt</h1>')
    expect(html).toContain('class="shiki')
    expect(html).toContain('data-testid="popup-mounted">no</output>')
    expect(html).not.toContain('role="dialog"')
    expect(html).toMatch(/role="combobox"[^>]*>(?:<!--[^>]*-->|<span[^>]*>)*EU West/)
    expect(html).toContain('1,843.6 GB of 5,000 GB')
    expect(html).toMatch(/class="tabs-indicator">(?:<!--[^>]*-->)*<\/span><script>/)
    expect(html).toContain('>SM<')
    expect(html).not.toContain('src="/avatars/sofia.jpg"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('demos respond after hydration', async ({ visit, press }) => {
    const page = await visit('/guides/ssr-and-nuxt')

    await expect(page.getByTestId('popup-mounted')).toHaveText('yes, hidden until opened')
    await press(page.getByRole('button', { name: 'Shortcuts' }))
    const popover = page.getByRole('dialog', { name: 'Keyboard shortcuts' })
    await expect(popover).toBeVisible()
    await expect(popover).toContainText('Toggle sidebar')
    await page.keyboard.press('Escape')
    await expect(popover).toBeHidden()

    await press(page.getByRole('combobox', { name: 'Region' }))
    await press(page.getByRole('option', { name: 'Asia Pacific' }))
    await expect(page.getByRole('combobox', { name: 'Region' })).toHaveText('Asia Pacific')
    await expect(page.getByRole('meter', { name: 'Storage used' })).toContainText(
      '1,843.6 GB of 5,000 GB',
    )

    const tabs = page.getByRole('tablist', { name: 'Workspace sections' })
    const indicator = tabs.locator('.tabs-indicator')
    await expect(indicator).toHaveCSS('--active-tab-width', /\d+px/)
    await press(tabs.getByRole('tab', { name: 'Billing' }))
    await expect(page.getByRole('tabpanel', { name: 'Billing' })).toContainText('Pro plan')

    await expect(page.getByTestId('avatar-status')).toHaveText('loaded')
    await expect(page.getByRole('img', { name: 'Sofia Marin' })).toBeVisible()
  })
})
