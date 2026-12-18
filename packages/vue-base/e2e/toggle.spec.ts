import { expect, section, test } from './fixtures'

test.describe('Toggle', () => {
  test('uncontrolled toggles flip aria-pressed, disabled ignores presses', async ({
    demo,
    press,
  }) => {
    const page = await demo('toggle')
    const bold = page.getByRole('button', { name: 'Bold' })
    const italic = page.getByRole('button', { name: 'Italic' })
    await expect(bold).toHaveAttribute('aria-pressed', 'false')
    await expect(italic).toHaveAttribute('aria-pressed', 'true')
    await press(bold)
    await expect(bold).toHaveAttribute('aria-pressed', 'true')
    await expect(bold).toHaveAttribute('data-pressed', '')
    await press(italic)
    await expect(italic).toHaveAttribute('aria-pressed', 'false')
    const underline = page.getByRole('button', { name: 'Underline' })
    await expect(underline).toBeDisabled()
    await underline.click({ force: true })
    await expect(underline).toHaveAttribute('aria-pressed', 'false')
  })

  test('controlled toggle responds to keyboard and updates its slot', async ({ demo }) => {
    const page = await demo('toggle')
    const s = section(page, 'Controlled')
    const star = s.getByRole('button', { name: 'Star' })
    await expect(star).toHaveText('☆')
    await star.focus()
    await page.keyboard.press('Enter')
    await expect(star).toHaveText('★')
    await expect(s.getByText('pressed: true')).toBeVisible()
    await page.keyboard.press(' ')
    await expect(star).toHaveText('☆')
    await expect(s.getByText('pressed: false')).toBeVisible()
  })
})
