import { expect, section, test } from './fixtures'

test.describe('Popover', () => {
  test('opens from the trigger, closes with Close, Escape and outside press', async ({
    demo,
    press,
    mobile,
  }) => {
    const page = await demo('popover')
    const s = section(page, 'Basic')
    const trigger = s.getByRole('button', { name: 'Notifications' })
    await press(trigger)
    const popover = page.getByRole('dialog', { name: 'Notifications' })
    await expect(popover).toBeVisible()
    await expect(popover).toHaveAccessibleDescription('You are all caught up.')
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(s.getByText('open: true (last reason: trigger-press)')).toBeVisible()

    await press(popover.getByRole('button', { name: 'Close' }))
    await expect(popover).toBeHidden()
    await expect(s.getByText('open: false (last reason: close-press)')).toBeVisible()
    await expect(trigger).toBeFocused()

    await press(trigger)
    await page.keyboard.press('Escape')
    await expect(popover).toBeHidden()
    await expect(s.getByText(/last reason: escape-key/)).toBeVisible()

    await press(trigger)
    await expect(popover).toBeVisible()
    if (mobile) await page.touchscreen.tap(380, 650)
    else await page.mouse.click(1000, 650)
    await expect(popover).toBeHidden()
    await expect(s.getByText(/last reason: outside-press/)).toBeVisible()

    await press(trigger)
    await press(trigger)
    await expect(popover).toBeHidden()
  })

  test('hover opens after a delay, the popup keeps it open and leaving closes it', async ({
    demo,
    mobile,
  }) => {
    test.skip(mobile, 'hover only')
    const page = await demo('popover')
    const trigger = page.getByRole('button', { name: 'Hover me' })
    await trigger.hover()
    const popup = page.getByText('Moving into the popup keeps it open.')
    await expect(popup).toBeVisible()
    await page.getByRole('link', { name: 'A link' }).hover()
    await page.waitForTimeout(300)
    await expect(popup).toBeVisible()
    await page.mouse.move(5, 700, { steps: 4 })
    await expect(popup).toBeHidden()

    await trigger.hover()
    await expect(popup).toBeVisible()
    await trigger.click()
    await page.mouse.move(5, 700, { steps: 4 })
    await page.waitForTimeout(400)
    await expect(popup).toBeVisible()
  })

  test('hover trigger still toggles on tap', async ({ demo, mobile }) => {
    test.skip(!mobile, 'touch only')
    const page = await demo('popover')
    await page.getByRole('button', { name: 'Hover me' }).tap()
    await expect(page.getByText('Moving into the popup keeps it open.')).toBeVisible()
    await page.getByRole('button', { name: 'Hover me' }).tap()
    await expect(page.getByText('Moving into the popup keeps it open.')).toBeHidden()
  })

  test('modal popover traps focus and its nested popover closes first', async ({
    demo,
    press,
    mobile,
  }) => {
    const page = await demo('popover')
    const s = section(page, 'Modal with backdrop')
    const trigger = s.locator('button', { hasText: 'Edit profile' })
    await press(trigger)
    const popover = page.locator('[role="dialog"]').filter({ hasText: 'Profile' })
    await expect(popover).toBeVisible()
    await expect(page.locator('html')).toHaveCSS('overflow', 'hidden')
    const input = popover.getByRole('textbox')
    if (!mobile) await expect(input).toBeFocused()
    await input.fill('Grace')

    await press(popover.locator('button', { hasText: 'More options' }))
    const nested = page.getByText('Nested popover. Escape closes only this one.')
    await expect(nested).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(nested).toBeHidden()
    await expect(popover).toBeVisible()

    await press(popover.locator('button', { hasText: 'More options' }))
    await press(page.getByRole('button', { name: 'Done' }))
    await expect(nested).toBeHidden()
    await expect(popover).toBeVisible()

    if (mobile) await page.touchscreen.tap(380, 660)
    else await page.mouse.click(1200, 700)
    await expect(popover).toBeHidden()
    await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden')
  })

  test('detached triggers swap the payload and actionsRef closes it', async ({ demo, press }) => {
    const page = await demo('popover')
    const s = section(page, 'Detached triggers')
    await press(s.getByRole('button', { name: 'Ada' }))
    const popover = page.getByRole('dialog')
    await expect(popover).toHaveAccessibleName('Ada')
    await expect(popover).toContainText('Team: Engineering')
    await press(s.getByRole('button', { name: 'Linus' }))
    await expect(popover).toHaveAccessibleName('Linus')
    await expect(popover).toContainText('Team: Kernel')
    await press(s.getByRole('button', { name: 'Close via actionsRef' }))
    await expect(popover).toBeHidden()
  })
})
