import { expect, section, test } from './fixtures'

test.describe('ToggleGroup', () => {
  test('single group keeps one value and arrows rove focus with loop', async ({ demo, press }) => {
    const page = await demo('toggle-group')
    const s = section(page, 'Single')
    const group = s.getByRole('group', { name: 'Text alignment' })
    const left = group.getByRole('button', { name: 'Left' })
    const center = group.getByRole('button', { name: 'Center' })
    const right = group.getByRole('button', { name: 'Right' })
    await expect(left).toHaveAttribute('aria-pressed', 'true')
    await press(center)
    await expect(center).toHaveAttribute('aria-pressed', 'true')
    await expect(left).toHaveAttribute('aria-pressed', 'false')
    await expect(s.getByText('[ "center" ]')).toBeVisible()
    await press(center)
    await expect(s.getByText('[]')).toBeVisible()

    await left.focus()
    await page.keyboard.press('ArrowLeft')
    await expect(right).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(left).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(left).toHaveAttribute('aria-pressed', 'true')
  })

  test('multiple vertical group skips disabled items and does not loop', async ({
    demo,
    press,
  }) => {
    const page = await demo('toggle-group')
    const s = section(page, 'Multiple')
    const group = s.getByRole('group', { name: 'Formatting' })
    const bold = group.getByRole('button', { name: 'Bold' })
    const italic = group.getByRole('button', { name: 'Italic' })
    const underline = group.getByRole('button', { name: 'Underline' })
    await press(bold)
    await press(italic)
    await expect(s.getByText('[ "bold", "italic" ]')).toBeVisible()
    await italic.focus()
    await page.keyboard.press('ArrowDown')
    await expect(underline).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(underline).toBeFocused()
    await page.keyboard.press(' ')
    await expect(s.getByText('[ "bold", "italic", "underline" ]')).toBeVisible()
    await page.keyboard.press('Home')
    await expect(bold).toBeFocused()
    await page.keyboard.press('ArrowUp')
    await expect(bold).toBeFocused()
  })

  test('disabled group ignores presses', async ({ demo }) => {
    const page = await demo('toggle-group')
    const s = section(page, 'Disabled group')
    const b = s.getByRole('button', { name: 'B' })
    await expect(b).toBeDisabled()
    await b.click({ force: true })
    await expect(b).toHaveAttribute('aria-pressed', 'false')
    await expect(s.getByRole('button', { name: 'A' })).toHaveAttribute('aria-pressed', 'true')
  })
})
