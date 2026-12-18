import { expect, section, test } from './fixtures'

test.describe('Accordion', () => {
  test('single controlled accordion switches items and refuses to close the last one', async ({
    demo,
    press,
  }) => {
    const page = await demo('accordion')
    const s = section(page, 'Single')
    const first = s.getByRole('button', { name: 'What is Base UI?' })
    const second = s.getByRole('button', { name: 'How do I get started?' })
    await expect(first).toHaveAttribute('aria-expanded', 'true')
    await expect(s.getByText('A library of unstyled UI components.')).toBeVisible()

    await press(second)
    await expect(second).toHaveAttribute('aria-expanded', 'true')
    await expect(first).toHaveAttribute('aria-expanded', 'false')
    await expect(s.getByText('Install the package and import parts.')).toBeVisible()
    await expect(s.getByText('A library of unstyled UI components.')).toBeHidden()
    await expect(s.getByText('value: [ "two" ]')).toBeVisible()

    await press(second)
    await expect(second).toHaveAttribute('aria-expanded', 'true')
    await expect(s.getByText('value: [ "two" ]')).toBeVisible()
  })

  test('Tab moves between triggers and Enter or Space toggles them', async ({ demo, mobile }) => {
    test.skip(mobile, 'WebKit on iOS does not move focus to buttons with Tab')
    const page = await demo('accordion')
    const s = section(page, 'Single')
    const first = s.getByRole('button', { name: 'What is Base UI?' })
    const third = s.getByRole('button', { name: 'Can I use it for my project?' })
    await first.focus()
    await page.keyboard.press('ArrowDown')
    await expect(first).toBeFocused()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await expect(third).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(third).toHaveAttribute('aria-expanded', 'true')
    await expect(s.getByText('value: [ "three" ]')).toBeVisible()
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Shift+Tab')
    await expect(first).toBeFocused()
    await page.keyboard.press(' ')
    await expect(first).toHaveAttribute('aria-expanded', 'true')
    await expect(third).toHaveAttribute('aria-expanded', 'false')
  })

  test('multiple accordion keeps several panels open and skips the disabled item', async ({
    demo,
    press,
    mobile,
  }) => {
    const page = await demo('accordion')
    const s = section(page, 'Multiple')
    const first = s.getByRole('button', { name: 'What is Base UI?' })
    const disabled = s.getByRole('button', { name: 'How do I get started?' })
    const third = s.getByRole('button', { name: 'Can I use it for my project?' })
    await press(first)
    await press(third)
    await expect(first).toHaveAttribute('aria-expanded', 'true')
    await expect(third).toHaveAttribute('aria-expanded', 'true')
    await expect(disabled).toHaveAttribute('data-disabled', '')
    await disabled.click({ force: true })
    await expect(disabled).toHaveAttribute('aria-expanded', 'false')
    if (mobile) return
    await first.focus()
    await page.keyboard.press('Tab')
    await expect(third).toBeFocused()
  })

  test('hiddenUntilFound panels stay in the DOM while closed', async ({ demo }) => {
    const page = await demo('accordion')
    const s = section(page, 'Multiple')
    const panel = s.getByText('Install the package and import parts.')
    await expect(panel).toBeAttached()
    await expect(panel).toBeHidden()
  })

  test('horizontal accordion exposes its orientation and toggles items', async ({
    demo,
    press,
  }) => {
    const page = await demo('accordion')
    const s = section(page, 'Horizontal orientation')
    await expect(s.locator('[data-orientation="horizontal"]').first()).toBeAttached()
    const three = s.getByRole('button', { name: /^three/ })
    await press(three)
    await expect(three).toHaveAttribute('aria-expanded', 'true')
    await expect(s.getByText('Of course, it is open source.')).toBeVisible()
  })
})
