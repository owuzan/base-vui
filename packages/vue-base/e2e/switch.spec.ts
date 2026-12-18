import { expect, section, test } from './fixtures'

test.describe('Switch', () => {
  test('toggles by pointer and label, disabled and readOnly ignore presses', async ({
    demo,
    press,
  }) => {
    const page = await demo('switch')
    const s = section(page, 'Switch')
    const wifi = s.getByRole('switch', { name: /Wi-Fi/ })
    await expect(wifi).toBeChecked()
    await press(wifi)
    await expect(wifi).not.toBeChecked()
    await expect(s.getByText('Wi-Fi: false')).toBeVisible()
    await press(s.getByText('Wi-Fi: false'))
    await expect(wifi).toBeChecked()
    await expect(wifi).toHaveAttribute('data-checked', '')

    const disabled = s.getByRole('switch', { name: 'Disabled' })
    await s.getByText('Disabled').click({ force: true })
    await expect(disabled).not.toBeChecked()
    const readOnly = s.getByRole('switch', { name: 'Read only' })
    await s.getByText('Read only').click({ force: true })
    await expect(readOnly).toBeChecked()
  })

  test('keyboard toggles focused switches', async ({ demo }) => {
    const page = await demo('switch')
    const wifi = page.getByRole('switch', { name: /Wi-Fi/ })
    await wifi.focus()
    await page.keyboard.press(' ')
    await expect(wifi).not.toBeChecked()
    const bluetooth = page.getByRole('switch', { name: 'Bluetooth' })
    await bluetooth.focus()
    await page.keyboard.press('Enter')
    await expect(bluetooth).toBeChecked()
    await page.keyboard.press(' ')
    await expect(bluetooth).not.toBeChecked()
  })

  test('field switch is labelled and toggles its hidden value', async ({ demo, press }) => {
    const page = await demo('switch')
    const s = section(page, 'Inside Field')
    const notifications = s.getByRole('switch', { name: 'Notifications' })
    await press(s.getByText('Notifications'))
    await expect(notifications).toBeChecked()
    await expect(s.locator('input[name="notifications"]').last()).toHaveValue('yes')
  })
})
