import { expect, test } from '../fixtures'

test.describe('Tabs page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/tabs')).text()
    expect(html).toContain('<h1 class="doc-title">Tabs</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).toContain('role="tablist"')
    expect(html).toContain('role="presentation"')
    expect(html).not.toContain('role="dialog"')
    expect(html).not.toContain('role="listbox"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('the hero indicator is positioned before hydration', async ({ page }) => {
    await page.route('**/_nuxt/**/*.js', (route) => route.abort())
    await page.goto('/components/tabs')
    const indicator = page.getByRole('tablist', { name: 'Workspace' }).locator('.tabs-indicator')
    await expect(indicator).toHaveAttribute('style', /--active-tab-width:\s*\d/)
  })

  test('hero switches panels with the pointer and the keyboard', async ({ visit, press }) => {
    const page = await visit('/components/tabs')
    const list = page.getByRole('tablist', { name: 'Workspace' })
    await press(list.getByRole('tab', { name: 'Projects' }))
    await expect(list.getByRole('tab', { name: 'Projects' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(page.getByRole('tabpanel', { name: 'Projects' })).toContainText('billing-api')

    await list.getByRole('tab', { name: 'Projects' }).focus()
    await page.keyboard.press('ArrowRight')
    await expect(list.getByRole('tab', { name: 'Account' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('tabpanel', { name: 'Account' })).toContainText('8 of 10 used')
  })

  test('controlled tabs follow v-model', async ({ visit, press }) => {
    const page = await visit('/components/tabs')
    const list = page.getByRole('tablist', { name: 'Checkout steps' })
    const readout = page.getByTestId('checkout-step')
    await press(page.getByRole('button', { name: 'Continue' }))
    await expect(readout).toHaveText('payment')
    await expect(list.getByRole('tab', { name: 'Payment' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await press(list.getByRole('tab', { name: 'Review' }))
    await expect(readout).toHaveText('review')
    await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled()
    await press(page.getByRole('button', { name: 'Back' }))
    await expect(readout).toHaveText('payment')
  })

  test('vertical tabs activate on focus and skip activating disabled tabs', async ({ visit }) => {
    const page = await visit('/components/tabs')
    const list = page.getByRole('tablist', { name: 'Settings' })
    await expect(list).toHaveAttribute('aria-orientation', 'vertical')
    await list.getByRole('tab', { name: 'Profile' }).focus()
    await page.keyboard.press('ArrowDown')
    await expect(page.getByRole('tabpanel', { name: 'Notifications' })).toBeVisible()
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    const billing = list.getByRole('tab', { name: 'Billing' })
    await expect(billing).toBeFocused()
    await expect(billing).toHaveAttribute('aria-disabled', 'true')
    await expect(list.getByRole('tab', { name: 'Security' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })

  test('the scrolling list brings the focused tab into view', async ({ visit }) => {
    const page = await visit('/components/tabs')
    // WebKit skips revealing the newly focused tab while the page is still smooth scrolling.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const list = page.getByRole('tablist', { name: 'Product categories' })
    await list.getByRole('tab', { name: 'Compute' }).focus()
    await page.keyboard.press('End')
    await page.keyboard.press('Enter')
    const media = list.getByRole('tab', { name: 'Media' })
    await expect(media).toHaveAttribute('aria-selected', 'true')
    await expect(media).toBeInViewport({ ratio: 0.95 })
    await expect(page.getByRole('tabpanel', { name: 'Media' })).toHaveText('4 products in Media.')
  })

  test('animated panels settle on the chosen plan', async ({ visit, press }) => {
    const page = await visit('/components/tabs')
    const list = page.getByRole('tablist', { name: 'Plans' })
    await press(list.getByRole('tab', { name: 'Team' }))
    const panel = page.getByRole('tabpanel', { name: 'Team' })
    await expect(panel).toContainText('$60')
    await expect(panel).not.toHaveAttribute('data-ending-style')
    await expect(page.getByRole('tabpanel', { name: 'Pro', exact: true })).toHaveCount(0)
  })

  test('kept-mounted panels keep their scroll position', async ({ visit, press }) => {
    const page = await visit('/components/tabs')
    const list = page.getByRole('tablist', { name: 'Deployment logs' })
    const build = page.locator('[aria-label="Build logs"]')
    await build.evaluate((el) => (el.scrollTop = 160))
    await press(list.getByRole('tab', { name: 'Runtime logs' }))
    await expect(build).toBeHidden()
    await press(list.getByRole('tab', { name: 'Build logs' }))
    await expect(build).toBeVisible()
    expect(await build.evaluate((el) => el.scrollTop)).toBe(160)
  })

  test('icon tabs show their label in a tooltip', async ({ visit, hasTouch }) => {
    test.skip(hasTouch, 'tooltips open on hover and focus')
    const page = await visit('/components/tabs')
    const list = page.getByRole('tablist', { name: 'View' })
    await list.getByRole('tab', { name: 'Board' }).hover()
    await expect(page.getByText('Board', { exact: true })).toBeVisible()
    await list.getByRole('tab', { name: 'Board' }).click()
    await expect(page.getByRole('tabpanel', { name: 'Board' })).toContainText('as a board')
  })

  test('a select in a tab panel of a dialog closes on its own', async ({ visit, press }) => {
    const page = await visit('/components/tabs')
    await press(page.getByRole('button', { name: 'Project settings' }))
    const dialog = page.getByRole('dialog', { name: 'Project settings' })
    await press(dialog.getByRole('tab', { name: 'Members' }))
    await expect(dialog.getByRole('tabpanel', { name: 'Members' })).toContainText('Grace Hopper')
    await press(dialog.getByRole('tab', { name: 'General' }))

    const region = dialog.getByRole('combobox', { name: 'Region' })
    await press(region)
    await press(page.getByRole('option', { name: 'Singapore' }))
    await expect(region).toHaveText('Singapore')
    await expect(dialog).toBeVisible()

    await press(region)
    await expect(page.getByRole('listbox')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('listbox')).toBeHidden()
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('tab', { name: 'General' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })
})
