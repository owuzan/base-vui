import { expect, test } from './fixtures'

test.describe('Button', () => {
  test('counts clicks from native, span and asChild link buttons', async ({ demo, press }) => {
    const page = await demo('button')
    await press(page.getByRole('button', { name: /Clicked 0 times/ }))
    await expect(page.getByRole('button', { name: 'Clicked 1 times' })).toBeVisible()
    await press(page.getByRole('button', { name: 'Span button' }))
    await expect(page.getByRole('button', { name: 'Clicked 2 times' })).toBeVisible()
    await press(page.getByRole('button', { name: 'Link via asChild' }))
    await expect(page.getByRole('button', { name: 'Clicked 3 times' })).toBeVisible()
  })

  test('keyboard activates the non-native button with Enter and Space', async ({ demo }) => {
    const page = await demo('button')
    const span = page.getByRole('button', { name: 'Span button' })
    await expect(span).toHaveAttribute('tabindex', '0')
    await span.focus()
    await page.keyboard.press('Enter')
    await page.keyboard.press(' ')
    await expect(page.getByRole('button', { name: 'Clicked 2 times' })).toBeVisible()
  })

  test('disabled buttons ignore presses and focusableWhenDisabled stays in the tab order', async ({
    demo,
  }) => {
    const page = await demo('button')
    const disabled = page.getByRole('button', { name: 'Disabled', exact: true })
    await expect(disabled).toBeDisabled()
    const focusable = page.getByRole('button', { name: 'Focusable when disabled' })
    await expect(focusable).toHaveAttribute('aria-disabled', 'true')
    await expect(focusable).toHaveAttribute('data-disabled', '')
    await focusable.click({ force: true })
    await focusable.focus()
    await expect(focusable).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('button', { name: 'Clicked 0 times' })).toBeVisible()
  })
})
