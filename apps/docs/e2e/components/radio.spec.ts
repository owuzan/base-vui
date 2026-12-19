import { expect, test } from '../fixtures'

test.describe('Radio page', () => {
  test('server HTML has the page content, checked radios and no portaled popups', async ({
    request,
  }) => {
    const html = await (await request.get('/components/radio')).text()
    expect(html).toContain('<h1 class="doc-title">Radio</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).toContain('role="radiogroup"')
    expect(html).toMatch(/role="radio"[^>]*aria-checked="true"/)
    expect(html).not.toContain('role="dialog"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('labels check radios and the arrow keys move the selection', async ({ visit, press }) => {
    const page = await visit('/components/radio')
    const apples = page.getByRole('radiogroup', { name: 'Best apple' })
    await expect(apples.getByRole('radio', { name: 'Fuji' })).toBeChecked()
    await press(apples.getByText('Gala'))
    await expect(apples.getByRole('radio', { name: 'Gala' })).toBeChecked()
    await expect(apples.getByRole('radio', { name: 'Fuji' })).not.toBeChecked()

    const theme = page.getByRole('radiogroup', { name: 'Theme' })
    await press(theme.getByRole('radio', { name: 'Dark' }))
    await expect(page.getByTestId('theme')).toHaveText('dark')
    await page.keyboard.press('ArrowRight')
    await expect(page.getByTestId('theme')).toHaveText('system')
    await expect(theme.getByRole('radio', { name: 'System' })).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(page.getByTestId('theme')).toHaveText('light')
  })

  test('object values, disabled, read-only and native buttons', async ({ visit, press }) => {
    const page = await visit('/components/radio')
    const plans = page.getByRole('radiogroup', { name: 'Plan' })
    await expect(plans.getByRole('radio', { name: /^Pro/ })).toBeChecked()
    await press(plans.getByText('Team', { exact: true }))
    await expect(page.getByTestId('plan-total')).toHaveText('Team, $50 per month')

    const shipping = page.getByRole('radiogroup', { name: 'Shipping' })
    await press(shipping.getByRole('radio', { name: 'Express, 1–2 days' }))
    await page.keyboard.press('ArrowDown')
    await expect(shipping.getByRole('radio', { name: 'Standard, 3–5 days' })).toBeChecked()
    await expect(shipping.getByRole('radio', { name: /Same day/ })).toBeDisabled()

    const region = page.getByRole('radiogroup', { name: 'Data region' })
    await press(region.getByText('Asia Pacific'))
    await expect(region.getByRole('radio', { name: 'Europe' })).toBeChecked()
    await expect(region.getByRole('radio', { name: 'Asia Pacific' })).not.toBeChecked()

    const email = page.getByRole('radiogroup', { name: 'Email notifications' })
    const never = email.getByRole('radio', { name: 'Never' })
    await expect(never).toHaveJSProperty('tagName', 'BUTTON')
    await press(email.getByText('Never'))
    await expect(never).toBeChecked()
  })

  test('the form validates the group and submits the checked value', async ({ visit, press }) => {
    const page = await visit('/components/radio')
    const form = page.locator('form', { has: page.getByText('Payment method') })
    await press(form.getByRole('button', { name: 'Place order' }))
    await expect(form.getByText('Choose how you want to pay.')).toBeVisible()
    await press(form.getByText('Invoice'))
    await expect(form.getByText('Choose how you want to pay.')).toBeHidden()
    await press(form.getByRole('button', { name: 'Place order' }))
    await expect(page.getByTestId('payment')).toHaveText('invoice')
  })

  test('keyboard selection scrolls a long list', async ({ visit, press }) => {
    const page = await visit('/components/radio')
    const zones = page.getByRole('radiogroup', { name: 'Time zone' })
    await press(zones.getByRole('radio', { name: 'London' }))
    for (let i = 0; i < 7; i++) await page.keyboard.press('ArrowDown')
    await expect(page.getByTestId('timezone')).toHaveText('Sydney (UTC+10)')
    await expect(zones.getByRole('radio', { name: 'Sydney' })).toBeInViewport()
  })

  test('a group inside a dialog saves and shows a toast', async ({ visit, press }) => {
    const page = await visit('/components/radio')
    await press(page.getByRole('button', { name: 'Change visibility' }))
    const dialog = page.getByRole('dialog', { name: 'Project visibility' })
    const team = dialog.getByRole('radio', { name: 'Team' })
    await expect(team).toBeChecked()
    await team.focus()
    await page.keyboard.press('ArrowDown')
    await expect(dialog.getByRole('radio', { name: 'Public' })).toBeChecked()
    await expect(dialog).toBeVisible()
    await press(dialog.getByRole('button', { name: 'Save' }))
    await expect(dialog).toBeHidden()
    await expect(page.getByTestId('visibility')).toHaveText('Public')
    await expect(page.getByText('The project is now public.')).toBeVisible()

    await press(page.getByRole('button', { name: 'Change visibility' }))
    await dialog.getByRole('radio', { name: 'Private' }).focus()
    await page.keyboard.press('Space')
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(page.getByTestId('visibility')).toHaveText('Public')
  })

  test('examples show their template and the CSS they use', async ({ visit, press }) => {
    const page = await visit('/components/radio')
    const example = page.locator('section.example', { has: page.locator('#scroll-area') })
    await press(example.getByRole('tab', { name: 'CSS' }))
    const css = example.getByRole('tabpanel')
    await expect(css).toContainText('.radio-option {')
    await expect(css).toContainText('.scrollbar {')
    await expect(css).not.toContainText('.radio-card')
  })
})
