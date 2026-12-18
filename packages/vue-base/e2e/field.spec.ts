import { expect, section, test } from './fixtures'

test.describe('Field', () => {
  test('onBlur validation shows the matching native error and clears it', async ({ demo }) => {
    const page = await demo('field')
    const s = section(page, 'onBlur validation')
    const email = s.getByRole('textbox', { name: 'Email' })
    await expect(email).toHaveAccessibleDescription('Validated when the field loses focus.')
    await email.focus()
    await email.blur()
    await expect(s.getByText('Please enter an email.')).toBeVisible()
    await expect(email).toHaveAttribute('aria-invalid', 'true')
    await expect(email).toHaveAttribute('data-touched', '')

    await email.fill('not-an-email')
    await email.blur()
    await expect(s.getByText('That is not an email address.')).toBeVisible()
    await expect(s.getByText('Please enter an email.')).toBeHidden()

    await email.fill('ada@example.com')
    await email.blur()
    await expect(s.getByText('That is not an email address.')).toBeHidden()
    await expect(email).not.toHaveAttribute('aria-invalid', 'true')
    await expect(email).toHaveAttribute('data-valid', '')
    await expect(email).toHaveAttribute('data-dirty', '')
    await expect(email).toHaveAttribute('data-filled', '')
  })

  test('onChange validation with debounce reports custom errors and validity', async ({ demo }) => {
    const page = await demo('field')
    const s = section(page, 'onChange with custom validate')
    const input = s.getByRole('textbox', { name: 'Username' })
    await input.pressSequentially('ada lovelace')
    await expect(s.getByText('Username cannot contain spaces')).toBeVisible()
    await expect(s.getByText(/valid: false, value: "ada lovelace"/)).toBeVisible()
    await input.fill('ada')
    await expect(s.getByText('Username cannot contain spaces')).toBeHidden()
    await expect(s.getByText(/valid: true, value: "ada"/)).toBeVisible()
  })

  test('async validation resolves after a delay', async ({ demo }) => {
    const page = await demo('field')
    const s = section(page, 'Async validation')
    const input = s.getByRole('textbox', { name: 'Display name' })
    await input.fill('admin')
    await expect(s.getByText('This name is taken')).toBeVisible()
    await input.fill('ada')
    await expect(s.getByText('This name is taken')).toBeHidden()
  })

  test('validate() from the template ref runs validation on demand', async ({ demo, press }) => {
    const page = await demo('field')
    const s = section(page, 'Field.Root without name')
    const input = s.getByRole('textbox', { name: /Nickname/ })
    await expect(input).toHaveAttribute('name', 'nick')
    await expect(s.getByText('Username cannot contain spaces')).toBeHidden()
    await press(s.getByRole('button', { name: 'Validate' }))
    await expect(s.getByText('Username cannot contain spaces')).toBeVisible()
    await input.fill('nospace')
    await press(s.getByRole('button', { name: 'Validate' }))
    await expect(s.getByText('Username cannot contain spaces')).toBeHidden()
  })

  test('a disabled field disables its control and label', async ({ demo }) => {
    const page = await demo('field')
    const s = section(page, 'Disabled')
    const input = s.getByRole('textbox', { name: 'Disabled field' })
    await expect(input).toBeDisabled()
    await expect(input).toHaveAttribute('data-disabled', '')
    await expect(s.getByText('Disabled field')).toHaveAttribute('data-disabled', '')
  })
})
