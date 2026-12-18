import { expect, section, test } from './fixtures'

test.describe('CheckboxGroup', () => {
  test('parent checkbox reflects and drives the children', async ({ demo, press }) => {
    const page = await demo('checkbox-group')
    const s = section(page, 'Parent checkbox')
    const parent = s.getByRole('checkbox', { name: /Apples$/ })
    const fuji = s.getByRole('checkbox', { name: /fuji$/ })
    const gala = s.getByRole('checkbox', { name: /gala$/ })
    const granny = s.getByRole('checkbox', { name: /granny-smith$/ })
    await expect(parent).toHaveAttribute('aria-checked', 'mixed')
    await expect(gala).toBeChecked()

    await press(parent)
    for (const box of [fuji, gala, granny]) await expect(box).toBeChecked()
    await expect(parent).toHaveAttribute('aria-checked', 'true')
    await expect(s.getByText('[ "fuji", "gala", "granny-smith" ]')).toBeVisible()

    await press(parent)
    for (const box of [fuji, gala, granny]) await expect(box).not.toBeChecked()
    await expect(s.getByText('[]')).toBeVisible()

    await press(fuji)
    await expect(parent).toHaveAttribute('aria-checked', 'mixed')
    await press(gala)
    await press(granny)
    await expect(parent).toHaveAttribute('aria-checked', 'true')
  })

  test('checkboxes identified by name track dirty state', async ({ demo, press }) => {
    const page = await demo('checkbox-group')
    const s = section(page, /identified by name/)
    await expect(s.getByRole('checkbox', { name: /email$/ })).toBeChecked()
    await expect(s.getByText('dirty: false')).toBeVisible()
    await press(s.getByRole('checkbox', { name: /sms$/ }))
    await expect(s.getByRole('checkbox', { name: /sms$/ })).toBeChecked()
    await expect(s.getByText('dirty: true')).toBeVisible()
  })

  test('a disabled group cannot be changed', async ({ demo }) => {
    const page = await demo('checkbox-group')
    const s = section(page, 'Disabled group')
    const b = s.getByRole('checkbox', { name: /B$/ })
    await expect(b).toHaveAttribute('data-disabled', '')
    await s.getByText('B', { exact: true }).click({ force: true })
    await expect(b).not.toBeChecked()
    await expect(s.getByRole('checkbox', { name: /A$/ })).toBeChecked()
  })
})
