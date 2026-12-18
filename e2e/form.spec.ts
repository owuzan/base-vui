import { expect, test } from './fixtures'

test.describe('Form', () => {
  test('submit validation focuses the first invalid field and shows errors', async ({
    demo,
    press,
  }) => {
    const page = await demo('form')
    const username = page.getByRole('textbox', { name: 'Username' })
    const age = page.getByRole('spinbutton', { name: 'Age' })
    await press(page.getByRole('button', { name: 'Submit' }))
    await expect(username).toBeFocused()
    await expect(username).toHaveAttribute('aria-invalid', 'true')
    await expect(age).toHaveAttribute('aria-invalid', 'true')

    await username.fill('ad')
    await age.fill('12')
    await press(page.getByRole('button', { name: 'Submit' }))
    await expect(page.getByText('You must be 18 or older')).toBeVisible()
    await expect(username).toHaveAttribute('aria-invalid', 'true')
  })

  test('server errors are shown and cleared on change, then a valid submit succeeds', async ({
    demo,
    press,
  }) => {
    const page = await demo('form')
    const username = page.getByRole('textbox', { name: 'Username' })
    const age = page.getByRole('spinbutton', { name: 'Age' })
    await username.fill('taken')
    await age.fill('30')
    await press(page.getByRole('button', { name: 'Submit' }))
    await expect(page.getByRole('button', { name: 'Submitting…' })).toBeDisabled()
    await expect(page.getByText('This username is already taken (server)')).toBeVisible()
    await username.fill('ada')
    await expect(page.getByText('This username is already taken (server)')).toBeHidden()
    await page.keyboard.press('Enter')
    await expect(page.locator('pre')).toContainText('"username": "ada"')
    await expect(page.locator('pre')).toContainText('"age": "30"')
  })
})
