import { expect, section, test } from './fixtures'

test.describe('Input', () => {
  test('v-model input reflects typing and the disabled input is inert', async ({ demo }) => {
    const page = await demo('input')
    const s = section(page, 'Standalone')
    const name = s.getByRole('textbox', { name: 'Name' })
    await name.pressSequentially('Ada')
    await expect(s.getByText('Value: "Ada"')).toBeVisible()
    await name.fill('')
    await expect(s.getByText('Value: ""')).toBeVisible()
    await expect(s.getByRole('textbox', { name: 'Disabled' })).toBeDisabled()
  })

  test('input inside a Field is labelled and validates on blur', async ({ demo }) => {
    const page = await demo('input')
    const s = section(page, 'Inside a Field')
    const city = s.getByRole('textbox', { name: 'City' })
    await city.focus()
    await expect(city).toHaveAttribute('data-focused', '')
    await city.blur()
    await expect(city).toHaveAttribute('aria-invalid', 'true')
    await expect(s.locator('.error')).toBeVisible()
    await city.fill('Paris')
    await expect(city).toHaveAttribute('data-dirty', '')
    await expect(city).toHaveAttribute('data-filled', '')
    await city.blur()
    await expect(city).not.toHaveAttribute('aria-invalid', 'true')
    await expect(s.locator('.error')).toHaveCount(0)
  })
})
