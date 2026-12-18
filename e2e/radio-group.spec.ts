import { expect, section, test } from './fixtures'

test.describe('RadioGroup', () => {
  test('required group blocks submit, then submits the chosen plan', async ({ demo, press }) => {
    const page = await demo('radio-group')
    const s = section(page, 'Field + Fieldset + Form')
    const group = s.getByRole('radiogroup')
    await press(s.getByRole('button', { name: 'Submit' }))
    await expect(group).toHaveAttribute('aria-invalid', 'true')
    await expect(s.getByRole('radio', { name: 'free' })).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(s.getByRole('radio', { name: 'pro' })).toBeChecked()
    await expect(group).not.toHaveAttribute('aria-invalid', 'true')
    await press(s.getByText('team', { exact: true }))
    await expect(s.getByRole('radio', { name: 'team' })).toBeChecked()
    await press(s.getByRole('button', { name: 'Submit' }))
    await expect(s.getByText('"plan": "team"')).toBeVisible()
  })

  test('legend labels the group and read-only ignores changes', async ({ demo, press }) => {
    const page = await demo('radio-group')
    const shipping = section(page, 'Labelled by a Fieldset legend').getByRole('radiogroup')
    await expect(shipping).toHaveAccessibleName('Shipping')
    await press(shipping.getByRole('radio', { name: 'express' }))
    await expect(shipping.getByRole('radio', { name: 'express' })).toBeChecked()

    const readOnly = page.getByRole('radiogroup', { name: 'Read only' })
    await expect(readOnly).toHaveAttribute('aria-readonly', 'true')
    await press(readOnly.getByRole('radio', { name: 'a' }))
    await expect(readOnly.getByRole('radio', { name: 'b' })).toBeChecked()
    await expect(readOnly.getByRole('radio', { name: 'a' })).not.toBeChecked()
  })
})
