import { expect, test } from './fixtures'

test.describe('Fieldset', () => {
  test('legend labels the group and disabling the fieldset disables every field', async ({
    demo,
    press,
  }) => {
    const page = await demo('fieldset')
    const group = page.getByRole('group', { name: 'Billing details' })
    await expect(group).toBeVisible()
    const company = group.getByRole('textbox', { name: 'Company' })
    const tax = group.getByRole('textbox', { name: 'Tax ID' })
    await company.fill('Acme')
    await expect(company).toHaveValue('Acme')

    await press(page.getByLabel('Disable fieldset'))
    await expect(group).toHaveAttribute('data-disabled', '')
    await expect(company).toBeDisabled()
    await expect(tax).toBeDisabled()
    await expect(company).toHaveAttribute('data-disabled', '')

    await press(page.getByLabel('Disable fieldset'))
    await expect(company).toBeEnabled()
    await tax.fill('DE123')
    await expect(tax).toHaveValue('DE123')
  })
})
