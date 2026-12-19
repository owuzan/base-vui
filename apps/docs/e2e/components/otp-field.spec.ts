import { expect, test } from '../fixtures'

test.describe('OTP Field page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/otp-field')).text()
    expect(html).toContain('<h1 class="doc-title">OTP Field</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).toContain('autocomplete="one-time-code"')
    expect(html).not.toContain('role="dialog"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('typing fills the slots and the keyboard moves between them', async ({ visit, press }) => {
    const page = await visit('/components/otp-field')
    const first = page.getByRole('textbox', { name: 'Verification code' })
    const group = first.locator('..')
    await press(first)
    await page.keyboard.type('1234')
    await expect(group.getByRole('textbox', { name: 'Character 5 of 6' })).toBeFocused()
    await expect(group).toHaveAttribute('data-filled', '')
    await page.keyboard.press('Backspace')
    await expect(group.getByRole('textbox', { name: 'Character 4 of 6' })).toBeFocused()
    await expect(group.getByRole('textbox', { name: 'Character 4 of 6' })).toHaveValue('')
    await page.keyboard.press('Home')
    await expect(first).toBeFocused()
    await page.keyboard.type('98')
    await expect(group.getByRole('textbox', { name: 'Character 2 of 6' })).toHaveValue('8')
  })

  test('controlled code is verified on completion and can be cleared', async ({ visit, press }) => {
    const page = await visit('/components/otp-field')
    const status = page.getByTestId('otp-status')
    const first = page.getByRole('textbox', { name: 'Sign-in code' })
    await press(first)
    await page.keyboard.type('111111')
    await expect(status).toHaveText('That code is not right')
    await press(page.getByRole('button', { name: 'Clear' }))
    await expect(first).toHaveValue('')
    await expect(first).toBeFocused()
    await expect(status).toHaveText('Waiting for 6 digits')
    await press(first)
    await page.keyboard.type('246810')
    await expect(status).toHaveText('Verified')
    await expect(first).toHaveAttribute('readonly', '')
  })

  test('alphanumeric codes are uppercased and rejected input is announced', async ({
    visit,
    press,
  }) => {
    const page = await visit('/components/otp-field')
    await press(page.getByRole('textbox', { name: 'Recovery code' }))
    await page.keyboard.type('ab-')
    await expect(page.getByTestId('otp-feedback')).toContainText('Use letters and numbers only')
    await page.keyboard.type('12cd')
    await expect(page.getByTestId('otp-feedback')).toBeEmpty()
    await expect(page.getByTestId('recovery-code')).toHaveText('AB12CD')
  })

  test('pasting a code fills every slot from the focused one', async ({
    visit,
    press,
    browserName,
  }) => {
    test.skip(browserName === 'firefox', 'Firefox drops clipboardData from synthetic paste events')
    const page = await visit('/components/otp-field')
    const first = page.getByRole('textbox', { name: 'Recovery code' })
    await press(first)
    await first.evaluate((el) => {
      const data = new DataTransfer()
      data.setData('text/plain', 'k7 q2mx')
      el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true }))
    })
    await expect(page.getByTestId('recovery-code')).toHaveText('K7Q2MX')
  })

  test('mask can be toggled', async ({ visit, press }) => {
    const page = await visit('/components/otp-field')
    const first = page.getByLabel('Card PIN')
    await expect(first).toHaveAttribute('type', 'password')
    await press(page.getByRole('button', { name: 'Show PIN' }))
    await expect(first).toHaveAttribute('type', 'text')
  })

  test('form validates, auto-submits and shows server errors', async ({ visit, press }) => {
    const page = await visit('/components/otp-field')
    const example = page.locator('section.example', { has: page.locator('#field') })
    await press(example.getByRole('button', { name: 'Confirm' }))
    await expect(example.locator('.field-error')).toHaveText('Enter the code to continue.')
    const first = example.getByRole('textbox', { name: 'Confirmation code' })
    await expect(first).toBeFocused()
    await page.keyboard.type('123')
    await press(example.getByRole('button', { name: 'Confirm' }))
    await expect(example.locator('.field-error')).toHaveText('Enter all 6 digits.')
    await press(first)
    await page.keyboard.press('ControlOrMeta+Backspace')
    await page.keyboard.type('111111')
    await expect(example.locator('.field-error')).toHaveText(
      'This code has expired. Request a new one.',
    )
    await expect(first).toHaveAttribute('aria-invalid', 'true')
    await press(first)
    await page.keyboard.press('ControlOrMeta+Backspace')
    await page.keyboard.type('135790')
    await expect(page.getByTestId('confirmed-code')).toHaveText('135790')
  })

  test('a toast can be shown while the dialog is open', async ({ visit, press, hasTouch }) => {
    const page = await visit('/components/otp-field')
    await press(page.getByRole('button', { name: 'Verify this device' }))
    const dialog = page.getByRole('dialog', { name: 'Two-step verification' })
    const first = dialog.getByRole('textbox', { name: 'Code' })
    if (hasTouch) await press(first)
    await expect(first).toBeFocused()
    await page.keyboard.type('12')
    await press(dialog.getByRole('button', { name: 'Resend code' }))
    const toast = page.getByRole('dialog', { name: 'New code sent' })
    await expect(toast).toBeVisible()
    await expect(dialog).toBeVisible()
    await expect(first).toHaveValue('')
    await expect(first).toBeFocused()
    await toast.hover()
    await press(toast.getByRole('button', { name: 'Dismiss notification' }))
    await expect(toast).toHaveCount(0)
    await expect(dialog).toBeVisible()
    await press(first)
    await page.keyboard.type('482913')
    await expect(dialog).toHaveCount(0)
    await expect(page.getByRole('dialog', { name: 'Device verified' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Verify another device' })).toBeVisible()
  })

  test('examples show their template and the CSS they use', async ({ visit, press }) => {
    const page = await visit('/components/otp-field')
    const example = page.locator('section.example', { has: page.locator('#grouped') })
    await press(example.getByRole('tab', { name: 'CSS' }))
    const css = example.getByRole('tabpanel')
    await expect(css).toContainText('.otp-field-separator {')
    await expect(css).not.toContainText('.otp-field-feedback')
  })
})
