import { expect, test } from '../fixtures'

test.describe('Scroll Area page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/scroll-area')).text()
    expect(html).toContain('<h1 class="doc-title">Scroll Area</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).toContain('API latency on December 4')
    expect(html).not.toContain('role="dialog"')
    expect(html).not.toContain('aria-label="Notification list"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('the hero scrolls and shows its thumb', async ({ visit }) => {
    const page = await visit('/components/scroll-area')
    const viewport = page.getByLabel('Incident summary', { exact: true })
    await expect(viewport).toHaveAttribute('data-has-overflow-y', '')
    await expect(viewport).toHaveAttribute('tabindex', '0')
    await viewport.focus()
    await page.keyboard.press('End')
    await expect(viewport).toHaveAttribute('data-overflow-y-start', '')
    await expect(viewport).not.toHaveAttribute('data-overflow-y-end', '')
    const thumb = page.locator('.example-preview').first().locator('.scrollbar-thumb')
    expect(await thumb.evaluate((el) => el.getBoundingClientRect().height)).toBeGreaterThan(16)
  })

  test('both scrollbars meet at a corner', async ({ visit }) => {
    const page = await visit('/components/scroll-area')
    const example = page
      .locator('section.example', { has: page.locator('#both-scrollbars') })
      .locator('.example-preview')
    await expect(example.locator('.scrollbar[data-orientation="vertical"]')).toBeAttached()
    await expect(example.locator('.scrollbar[data-orientation="horizontal"]')).toBeAttached()
    const corner = example.locator('.scroll-area-corner')
    await expect(corner).toBeAttached()
    expect(await corner.evaluate((el) => el.getBoundingClientRect().width)).toBeGreaterThan(0)
  })

  test('the carousel buttons follow the scroll state', async ({ visit, press }) => {
    const page = await visit('/components/scroll-area')
    const previous = page.getByRole('button', { name: 'Previous templates' })
    const next = page.getByRole('button', { name: 'Next templates' })
    await expect(previous).toBeDisabled()
    await expect(next).toBeEnabled()
    await press(next)
    await expect(previous).toBeEnabled()
    const viewport = page.getByLabel('Templates', { exact: true })
    await viewport.evaluate((el) => (el.scrollLeft = el.scrollWidth))
    await expect(next).toBeDisabled()
  })

  test('the back to top button appears past the threshold', async ({ visit, press }) => {
    const page = await visit('/components/scroll-area')
    const viewport = page.getByLabel('Changelog', { exact: true })
    const button = page.getByRole('button', { name: 'Back to top' })
    await expect(button).toBeHidden()
    await viewport.evaluate((el) => (el.scrollTop = 60))
    await expect(button).toBeHidden()
    await viewport.evaluate((el) => (el.scrollTop = 200))
    await expect(button).toBeVisible()
    await press(button)
    await expect.poll(() => viewport.evaluate((el) => el.scrollTop)).toBe(0)
    await expect(button).toBeHidden()
  })

  test('a scroll area in a popover scrolls without closing it', async ({ visit, press }) => {
    const page = await visit('/components/scroll-area')
    await press(page.getByRole('button', { name: 'Notifications', exact: true }))
    const popover = page.getByRole('dialog', { name: 'Notifications' })
    await expect(popover).toBeVisible()
    const viewport = popover.getByLabel('Notification list', { exact: true })
    await expect(viewport).toHaveAttribute('data-has-overflow-y', '')
    await viewport.evaluate((el) => (el.scrollTop = el.scrollHeight))
    await expect(viewport).toHaveAttribute('data-overflow-y-start', '')
    await expect(popover).toBeVisible()
  })

  test('a scroll area in a dialog, with a toast above it', async ({ visit, press }) => {
    const page = await visit('/components/scroll-area')
    await press(page.getByRole('button', { name: 'Review terms' }))
    const dialog = page.getByRole('dialog', { name: 'Terms of service' })
    const viewport = dialog.getByLabel('Terms', { exact: true })
    await expect(viewport).toHaveAttribute('data-has-overflow-y', '')
    await viewport.focus()
    await page.keyboard.press('PageDown')
    await expect(viewport).toHaveAttribute('data-overflow-y-start', '')

    await press(dialog.getByRole('button', { name: 'Download PDF' }))
    const toast = page.getByRole('dialog', { name: 'Download started' })
    await expect(toast).toBeVisible()
    await toast.hover()
    await press(toast.getByRole('button', { name: 'Dismiss notification' }))
    await expect(toast).toBeHidden()
    await expect(dialog).toBeVisible()

    await press(dialog.getByRole('button', { name: 'Accept' }))
    await expect(dialog).toBeHidden()
    await expect(page.getByTestId('terms-status')).toHaveText('Accepted')
  })
})
