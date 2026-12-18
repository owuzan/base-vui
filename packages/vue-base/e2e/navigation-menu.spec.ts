import { expect, section, settled, test } from './fixtures'

test.describe('NavigationMenu', () => {
  test('clicking triggers opens and switches content, Escape closes', async ({ demo, press }) => {
    const page = await demo('navigation-menu')
    const s = section(page, 'Hover or click')
    const overview = s.getByRole('button', { name: /Overview/ })
    const handbook = s.getByRole('button', { name: /Handbook/ })
    await press(overview)
    await expect(overview).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByRole('link', { name: /Quick start/ })).toBeVisible()
    await expect(s.getByText('value: overview')).toBeVisible()
    await press(handbook)
    await expect(page.getByRole('link', { name: /Styling/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /Quick start/ })).toBeHidden()
    await expect(s.getByText('value: handbook')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('link', { name: /Styling/ })).toBeHidden()
    await expect(handbook).toHaveAttribute('aria-expanded', 'false')
  })

  test('hover opens the menu and leaving closes it', async ({ demo, mobile }) => {
    test.skip(mobile, 'hover only')
    const page = await demo('navigation-menu')
    const s = section(page, 'Hover or click')
    await s.getByRole('button', { name: /Overview/ }).hover()
    await expect(page.getByRole('link', { name: /Quick start/ })).toBeVisible()
    await s.getByRole('button', { name: /Handbook/ }).hover()
    await expect(page.getByRole('link', { name: /Styling/ })).toBeVisible()
    await page.mouse.move(1200, 700, { steps: 5 })
    await expect(page.getByRole('link', { name: /Styling/ })).toBeHidden()
  })

  test('keyboard opens content and moves focus into links', async ({ demo, mobile }) => {
    test.skip(mobile, 'WebKit on iOS does not move focus to links with Tab')
    const page = await demo('navigation-menu')
    const s = section(page, 'Hover or click')
    const overview = s.getByRole('button', { name: /Overview/ })
    await overview.focus()
    await page.keyboard.press('ArrowRight')
    await expect(s.getByRole('button', { name: /Handbook/ })).toBeFocused()
    await page.keyboard.press('ArrowLeft')
    await expect(overview).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('link', { name: /Quick start/ })).toBeVisible()
    await page.keyboard.press('Tab')
    await expect(page.getByRole('link', { name: /Quick start/ })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('link', { name: /Quick start/ })).toBeHidden()
    await expect(overview).toBeFocused()
  })

  test('nested submenu opens inside the handbook content and links close the menu', async ({
    demo,
    press,
  }) => {
    const page = await demo('navigation-menu')
    const s = section(page, 'Hover or click')
    await press(s.getByRole('button', { name: /Handbook/ }))
    await settled(page.locator('.popup').first())
    const more = page.getByRole('button', { name: /More guides/ })
    await press(more)
    await expect(more).toHaveAttribute('aria-expanded', 'true')
    const nestedLinks = page.getByRole('link', { name: 'Accessibility', exact: true })
    await expect(nestedLinks).toBeVisible()
    await press(nestedLinks)
    await expect(page.getByRole('link', { name: /Styling/ })).toBeHidden()
    await expect(s.getByText(/^value:\s*$/)).toBeVisible()
  })

  test('outside press closes the menu', async ({ demo, press, mobile }) => {
    const page = await demo('navigation-menu')
    const s = section(page, 'Hover or click')
    await press(s.getByRole('button', { name: /Overview/ }))
    await expect(page.getByRole('link', { name: /Quick start/ })).toBeVisible()
    if (mobile) await page.touchscreen.tap(380, 660)
    else await page.mouse.click(1200, 700)
    await expect(page.getByRole('link', { name: /Quick start/ })).toBeHidden()
  })

  test('preventUnmountOnClose keeps the popup until unmount() is called', async ({
    demo,
    press,
  }) => {
    const page = await demo('navigation-menu')
    const s = section(page, 'preventUnmountOnClose')
    await press(s.getByRole('button', { name: /Externally animated/ }))
    const link = page.getByRole('link', { name: 'Animation' })
    await expect(link).toBeVisible()
    await press(s.getByRole('button', { name: 'close() action' }))
    await page.waitForTimeout(150)
    await expect(link).toBeAttached()
    await expect(link).toHaveCount(0, { timeout: 3000 })
  })
})
