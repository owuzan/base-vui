import { expect, test } from '../fixtures'

test.describe('Password Field page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/password-field')).text()
    expect(html).toContain('<h1 class="doc-title">Password Field</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).toContain('type="password"')
    expect(html).not.toContain('role="dialog"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('the toggle reveals and hides the password', async ({ visit, press }) => {
    const page = await visit('/components/password-field')
    const input = page.getByLabel('Password', { exact: true }).first()
    const toggle = page.getByRole('button', { name: 'Show password' }).first()
    await input.fill('hunter2')
    await expect(input).toHaveAttribute('type', 'password')
    await expect(toggle).toHaveAttribute('aria-pressed', 'false')
    await expect(toggle).toHaveAttribute('aria-controls', (await input.getAttribute('id'))!)

    await press(toggle)
    await expect(input).toHaveAttribute('type', 'text')
    await expect(input).toHaveAttribute('autocomplete', 'off')
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    await expect(input).toHaveValue('hunter2')

    await press(toggle)
    await expect(input).toHaveAttribute('type', 'password')
  })

  test('one switch controls both fields', async ({ visit, press }) => {
    const page = await visit('/components/password-field')
    const newPassword = page.getByLabel('New password', { exact: true })
    const confirm = page.getByLabel('Confirm password')
    await press(page.getByRole('switch', { name: 'Show passwords' }))
    await expect(page.getByTestId('revealed')).toHaveText('true')
    await expect(newPassword).toHaveAttribute('type', 'text')
    await expect(confirm).toHaveAttribute('type', 'text')

    await press(page.getByRole('button', { name: 'Show confirmation' }))
    await expect(page.getByTestId('revealed')).toHaveText('false')
    await expect(newPassword).toHaveAttribute('type', 'password')
    await expect(page.getByRole('switch', { name: 'Show passwords' })).not.toBeChecked()
  })

  test('the animated icon follows data-revealed', async ({ visit, press }) => {
    const page = await visit('/components/password-field')
    const toggle = page.getByRole('button', { name: 'Show API key' })
    const indicator = toggle.locator('.password-field-eye')
    await expect(indicator).not.toHaveAttribute('data-revealed')
    await press(toggle)
    await expect(indicator).toHaveAttribute('data-revealed', '')
    await expect(page.getByLabel('API key', { exact: true })).toHaveValue(
      'sk_live_51Hq8vK2eZvKYlo2C',
    )
  })

  test('validation and submit hide a revealed password', async ({ visit, press, browserName }) => {
    const page = await visit('/components/password-field')
    const form = page.locator('form', { has: page.getByRole('button', { name: 'Sign in' }) })
    await press(form.getByRole('button', { name: 'Sign in' }))
    await expect(form.getByText('Enter your password.')).toBeVisible()

    await form.getByLabel('Email').fill('ada@example.com')
    const password = form.getByLabel('Password', { exact: true })
    await password.fill('short')
    await press(form.getByRole('button', { name: 'Show password' }))
    await expect(page.getByTestId('reason')).toHaveText('none')
    // Safari clears tooShort when submit hides the password, so the short one goes through,
    // as it does with Base UI.
    await press(form.getByRole('button', { name: 'Sign in' }))
    if (browserName !== 'webkit') {
      await expect(form.getByText('Passwords are at least 8 characters.')).toBeVisible()
    }

    await password.fill('correct horse')
    await press(form.getByRole('button', { name: 'Show password' }))
    await press(form.getByRole('button', { name: 'Sign in' }))
    await expect(page.getByTestId('signed-in')).toHaveText('ada@example.com')
    await expect(page.getByTestId('reason')).toHaveText('form-submit')
    await expect(password).toHaveAttribute('type', 'password')
  })

  test('the requirements checklist updates while typing', async ({ visit }) => {
    const page = await visit('/components/password-field')
    const input = page.getByLabel('Choose a password')
    const checklist = page.getByRole('list', { name: 'Password requirements' })
    await input.fill('abc')
    await expect(page.getByTestId('strength')).toHaveText('Too weak')
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await input.fill('Correct-Horse-42')
    await expect(page.getByTestId('strength')).toHaveText('Strong')
    await expect(checklist.getByText('Missing:')).toHaveCount(0)
    await expect(input).not.toHaveAttribute('aria-invalid')
  })

  test('a toast over the dialog stays interactive', async ({ visit, press, dismissToast }) => {
    const page = await visit('/components/password-field')
    await press(page.getByRole('button', { name: 'Change password' }))
    const dialog = page.getByRole('dialog', { name: 'Change password' })
    const newPassword = dialog.getByLabel('New password', { exact: true })
    await expect(newPassword).toHaveAttribute('type', 'password')

    await press(dialog.getByRole('button', { name: 'Generate' }))
    await expect(newPassword).toHaveAttribute('type', 'text')
    expect((await newPassword.inputValue()).length).toBe(20)
    const toast = page.getByRole('dialog', { name: 'Strong password generated' })
    await expect(toast).toBeVisible()
    await press(toast.getByRole('button', { name: 'Copy' }))
    await expect(dialog).toBeVisible()
    await dismissToast(toast)
    await expect(toast).toHaveCount(0)
    await expect(dialog).toBeVisible()

    await dialog.getByLabel('Current password', { exact: true }).fill('old-password')
    await press(dialog.getByRole('button', { name: 'Update password' }))
    await expect(dialog).toBeHidden()
    await expect(page.getByRole('dialog', { name: 'Password updated' })).toBeVisible()
  })
})
