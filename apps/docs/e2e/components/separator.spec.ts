import { expect, test } from '../fixtures'

test.describe('Separator page', () => {
  test('server HTML has the separators and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/separator')).text()
    expect(html).toContain('<h1 class="doc-title">Separator</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).toContain('role="separator"')
    expect(html).toContain('aria-orientation="vertical"')
    expect(html).not.toContain('role="dialog"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('hero: a vertical separator splits the navigation', async ({ visit }) => {
    const page = await visit('/components/separator')
    const nav = page.getByRole('navigation', { name: 'Main' })
    const separator = nav.getByRole('separator')
    await expect(separator).toHaveAttribute('aria-orientation', 'vertical')
    await expect(separator).toHaveAttribute('data-orientation', 'vertical')
    const box = (await separator.boundingBox())!
    expect(box.width).toBe(1)
    expect(box.height).toBeGreaterThan(10)
    await expect(nav.getByRole('link')).toHaveCount(6)
  })

  test('vertical: separators stretch to the height of the stats', async ({ visit }) => {
    const page = await visit('/components/separator')
    const stats = page.getByRole('region', { name: 'Last 24 hours' })
    const separators = stats.getByRole('separator')
    await expect(separators).toHaveCount(2)
    const stat = (await stats.getByText('Error rate').locator('..').boundingBox())!
    const box = (await separators.first().boundingBox())!
    expect(Math.round(box.height)).toBe(Math.round(stat.height))
  })

  test('labeled: horizontal separators around the label', async ({ visit, press }) => {
    const page = await visit('/components/separator')
    const form = page.locator('form', { hasText: 'Continue with GitHub' })
    const separators = form.getByRole('separator')
    await expect(separators).toHaveCount(2)
    await expect(separators.first()).toHaveAttribute('aria-orientation', 'horizontal')
    await expect(separators.first()).toHaveAttribute('data-orientation', 'horizontal')
    await form.getByRole('textbox', { name: 'Work email' }).fill('ada@acme.dev')
    await press(form.getByRole('button', { name: 'Email me a sign-in link' }))
    await expect(page.getByTestId('sent-to')).toHaveText('ada@acme.dev')
  })

  test('inline: separators render as spans inside the paragraph', async ({ visit }) => {
    const page = await visit('/components/separator')
    const byline = page.locator('p', { hasText: '6 min read' })
    const separators = byline.getByRole('separator')
    await expect(separators).toHaveCount(2)
    expect(await separators.first().evaluate((el) => el.tagName)).toBe('SPAN')
  })

  test('popover: separators inside the popup, Escape closes it', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/separator')
    const trigger = page.getByRole('button', { name: 'Cart (3)' })
    await press(trigger)
    const popup = page.getByRole('dialog', { name: 'Your cart' })
    await expect(popup).toBeVisible()
    await expect(popup.getByRole('separator')).toHaveCount(2)
    await expect(popup).toContainText('$227.00')

    if (hasTouch) {
      await press(popup.getByRole('button', { name: 'Checkout' }))
    } else {
      await page.keyboard.press('Escape')
      await expect(trigger).toBeFocused()
    }
    await expect(popup).toHaveCount(0)
  })
})
