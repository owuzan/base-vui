import { expect, test } from './fixtures'

test.describe('landing page', () => {
  test('server HTML has the hero, the demo and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/')).text()
    expect(html.match(/<h1\b/g)).toHaveLength(1)
    expect(html).toContain('Base UI, for Vue.')
    expect(html).toContain('role="switch"')
    expect(html).not.toContain('role="listbox"')
    expect(html).not.toContain('Alerts stay silent')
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
    const footer = page.getByRole('navigation', { name: 'Documentation' })
    await expect(footer.getByRole('link', { name: 'All components' })).toHaveAttribute(
      'href',
      '/components',
    )
    await expect(footer.getByRole('link', { name: 'SSR and Nuxt' })).toHaveAttribute(
      'href',
      '/guides/ssr-and-nuxt',
    )
  })

  test('the switch turns the sound settings on and off', async ({ visit, press }) => {
    const page = await visit('/')
    const sound = page.getByRole('switch', { name: 'Play a sound' })
    const tone = page.getByRole('combobox', { name: 'Tone' })
    const volume = page.getByRole('slider', { name: 'Volume' })
    await expect(sound).toBeChecked()
    await expect(page.locator('.home-state')).toContainText('data-checked')

    await press(sound)
    await expect(sound).not.toBeChecked()
    await expect(page.locator('.home-state')).toContainText('data-unchecked')
    await expect(tone).toHaveAttribute('data-disabled', '')
    await expect(volume).toBeDisabled()

    await press(sound)
    await expect(sound).toBeChecked()
    await expect(volume).toBeEnabled()
  })

  test('the select picks a tone', async ({ visit, press }) => {
    const page = await visit('/')
    const tone = page.getByRole('combobox', { name: 'Tone' })
    await expect(tone).toHaveText('Chime')
    await press(tone)
    await press(page.getByRole('option', { name: 'Ripple' }))
    await expect(page.getByRole('listbox')).toBeHidden()
    await expect(tone).toHaveText('Ripple')
  })

  test('the slider moves with the keyboard', async ({ visit, isMobile }) => {
    test.skip(isMobile, 'no keyboard on touch devices')
    const page = await visit('/')
    const volume = page.getByRole('slider', { name: 'Volume' })
    await volume.focus()
    await page.keyboard.press('ArrowRight')
    await expect(volume).toHaveAttribute('aria-valuenow', '61')
    await page.keyboard.press('Home')
    await expect(volume).toHaveAttribute('aria-valuenow', '0')
  })

  test('the popover opens and closes', async ({ visit, press }) => {
    const page = await visit('/')
    await press(page.getByRole('button', { name: 'Quiet hours' }))
    const popover = page.getByRole('dialog', { name: 'Quiet hours' })
    await expect(popover).toBeVisible()
    await press(popover.getByRole('button', { name: 'Got it' }))
    await expect(popover).toBeHidden()
  })

  test('the install command can be copied', async ({ visit, press, browserName }) => {
    test.skip(browserName !== 'chromium', 'clipboard permissions are Chromium only')
    const page = await visit('/')
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
    await press(page.getByRole('button', { name: 'Copy install command' }))
    await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('pnpm add base-vui')
  })
})
