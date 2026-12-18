import { expect, section, test } from './fixtures'

test.describe('OTPField', () => {
  test('typing fills slots, advances focus and completes the value', async ({ demo }) => {
    const page = await demo('otpfield')
    const s = section(page, 'Verification code')
    const slots = s.locator('input.slot')
    await expect(slots).toHaveCount(6)
    await slots.first().focus()
    await page.keyboard.type('12a3')
    await expect(s.getByText('Value: 123 · Completed: no')).toBeVisible()
    await expect(slots.nth(3)).toBeFocused()
    await page.keyboard.type('456')
    await expect(s.getByText('Value: 123456 · Completed: 123456')).toBeVisible()
    await page.keyboard.press('Backspace')
    await expect(s.getByText(/Value: 12345 /)).toBeVisible()
    const focusedIndex = () =>
      slots.evaluateAll((els) => els.findIndex((el) => el === document.activeElement))
    const before = await focusedIndex()
    await page.keyboard.press('ArrowLeft')
    await expect.poll(focusedIndex).toBe(before - 1)
    await page.keyboard.press('Home')
    await expect(slots.first()).toBeFocused()
  })

  test('pasting a code fills every slot', async ({ demo }) => {
    const page = await demo('otpfield')
    const s = section(page, 'Verification code')
    const first = s.locator('input.slot').first()
    await first.focus()
    await first.evaluate((el) => {
      const data = { getData: (type: string) => (type === 'text/plain' ? '987654' : '') }
      const event = new Event('paste', { bubbles: true, cancelable: true })
      Object.defineProperty(event, 'clipboardData', { value: data })
      el.dispatchEvent(event)
    })
    await expect(s.getByText('Value: 987654 · Completed: 987654')).toBeVisible()
  })

  test('invite code normalizes to uppercase, rejects symbols and auto submits', async ({
    demo,
  }) => {
    const page = await demo('otpfield')
    const s = section(page, 'Invite code')
    const slots = s.locator('input.slot')
    await slots.first().focus()
    await page.keyboard.type('ab')
    await page.keyboard.type('#')
    await expect(s.getByText(/Last rejected input: #/)).toBeVisible()
    await page.keyboard.type('c1d')
    await expect(s.getByText(/Submitted: ABC1D/)).toBeVisible()
    await expect(slots.first()).toHaveValue('A')
  })

  test('masked field hides characters', async ({ demo }) => {
    const page = await demo('otpfield')
    const s = section(page, 'Masked alphanumeric')
    const slots = s.locator('input.slot')
    await slots.first().focus()
    await page.keyboard.type('a1')
    await expect(slots.first()).toHaveAttribute('type', 'password')
    await expect(slots.nth(1)).toHaveValue('1')
    await expect(slots.nth(2)).toBeFocused()
  })
})
