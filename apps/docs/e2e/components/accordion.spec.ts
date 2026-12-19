import { expect, test } from '../fixtures'

test.describe('Accordion page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/accordion')).text()
    expect(html).toContain('<h1 class="doc-title">Accordion</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).toContain('hidden="until-found"')
    expect(html).toContain('15% restocking fee')
    expect(html).not.toContain('role="dialog"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('the hero opens one item at a time', async ({ visit, press }) => {
    const page = await visit('/components/accordion')
    const first = page.getByRole('button', { name: 'What is base-vui?' })
    const second = page.getByRole('button', { name: 'How do I get started?' })
    await press(first)
    await expect(first).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByRole('region', { name: 'What is base-vui?' })).toBeVisible()
    await press(second)
    await expect(second).toHaveAttribute('aria-expanded', 'true')
    await expect(first).toHaveAttribute('aria-expanded', 'false')
    await expect(page.getByRole('region', { name: 'What is base-vui?' })).toHaveCount(0)
  })

  test('triggers are reachable with Tab and toggle with Enter and Space', async ({
    visit,
    hasTouch,
  }) => {
    test.skip(hasTouch, 'keyboard flow')
    const page = await visit('/components/accordion')
    const first = page.getByRole('button', { name: 'What is base-vui?' })
    await first.focus()
    await page.keyboard.press('Enter')
    await expect(first).toHaveAttribute('aria-expanded', 'true')
    await page.keyboard.press('Tab')
    await expect(page.getByRole('button', { name: 'How do I get started?' })).toBeFocused()
    await page.keyboard.press('Space')
    await expect(page.getByRole('button', { name: 'How do I get started?' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })

  test('the controlled accordion follows its model', async ({ visit, press }) => {
    const page = await visit('/components/accordion')
    const readout = page.getByTestId('open-steps')
    await expect(readout).toHaveText('build')
    await press(page.getByRole('button', { name: 'Test', exact: true }))
    await expect(readout).toHaveText('build, test')
    await press(page.getByRole('button', { name: 'Collapse all' }))
    await expect(readout).toHaveText('none')
    await expect(page.getByRole('button', { name: 'Build', exact: true })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    await press(page.getByRole('button', { name: 'Expand all' }))
    await expect(readout).toHaveText('build, test, deploy')
    await expect(page.getByRole('region', { name: 'Deploy' })).toBeVisible()
  })

  test('disabled items cannot be opened', async ({ visit }) => {
    const page = await visit('/components/accordion')
    const sso = page.getByRole('button', { name: /Single sign-on/ })
    await expect(sso).toBeDisabled()
    await expect(sso).toHaveAttribute('data-disabled', '')
  })

  test('revealing hidden-until-found text opens its panel', async ({ visit, browserName }) => {
    test.skip(browserName !== 'chromium', 'hidden="until-found" is Chromium only for now')
    const page = await visit('/components/accordion')
    const trigger = page.getByRole('button', { name: 'What is your return policy?' })
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    // window.find() does not fire beforematch, but fragment navigation into the panel does.
    await page.locator('.accordion-content', { hasText: '15% restocking fee' }).evaluate((el) => {
      el.id = 'restocking-fee'
      location.hash = 'restocking-fee'
    })
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByRole('region', { name: 'What is your return policy?' })).toContainText(
      '15% restocking fee',
    )
  })

  test('canceling a change keeps unsaved edits open', async ({ visit, press }) => {
    const page = await visit('/components/accordion')
    const profile = page.getByRole('button', { name: 'Profile', exact: true })
    const email = page.getByRole('button', { name: 'Email', exact: true }).first()
    const name = page.getByRole('textbox', { name: 'Display name' })
    await name.fill('Ada King')
    await press(email)
    await expect(profile).toHaveAttribute('aria-expanded', 'true')
    await expect(email).toHaveAttribute('aria-expanded', 'false')
    await expect(page.getByRole('alert')).toHaveText(/Save or discard/)
    await press(page.getByRole('button', { name: 'Save', exact: true }))
    await expect(page.getByRole('alert')).toHaveCount(0)
    await press(email)
    await expect(email).toHaveAttribute('aria-expanded', 'true')
    await expect(profile).toHaveAttribute('aria-expanded', 'false')
  })

  test('select and toasts inside the dialog keep it open', async ({ visit, press }) => {
    const page = await visit('/components/accordion')
    await press(page.getByRole('button', { name: 'Notification settings' }))
    const dialog = page.getByRole('dialog', { name: 'Notification settings', exact: true })
    await expect(dialog).toBeVisible()

    const digest = dialog.getByRole('combobox', { name: 'Activity digest' })
    await press(digest)
    await press(page.getByRole('option', { name: 'Daily' }))
    await expect(digest).toHaveText('Daily')
    await press(digest)
    await expect(page.getByRole('listbox')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('listbox')).toHaveCount(0)
    await expect(dialog).toBeVisible()

    await press(dialog.getByRole('button', { name: 'Mobile push' }))
    await expect(dialog.getByRole('button', { name: 'Email' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    await press(dialog.getByRole('button', { name: 'Send test notification' }))
    const toast = page.getByRole('dialog', { name: 'Test notification sent' })
    await expect(toast).toBeVisible()
    await toast.hover()
    await press(toast.getByRole('button', { name: 'Dismiss notification' }))
    await expect(toast).toBeHidden()
    await expect(dialog).toBeVisible()

    await press(dialog.getByRole('button', { name: 'Save' }))
    await expect(dialog).toHaveCount(0)
    await expect(page.getByRole('dialog', { name: 'Notification settings saved' })).toBeVisible()
  })

  test('examples show the CSS they use', async ({ visit, press }) => {
    const page = await visit('/components/accordion')
    const example = page.locator('section.example', { has: page.locator('#disabled') })
    await press(example.getByRole('tab', { name: 'CSS' }))
    const css = example.getByRole('tabpanel')
    await expect(css).toContainText('.accordion-panel {')
    await expect(css).toContainText('.badge {')
    await expect(css).not.toContainText('.accordion-dialog')
  })
})
