import { expect, section, test } from './fixtures'

test.describe('Dialog', () => {
  test('basic dialog opens, traps the page and closes from the button, Escape and backdrop', async ({
    demo,
    press,
    mobile,
  }) => {
    const page = await demo('dialog')
    const s = section(page, 'Basic')
    const trigger = s.locator('button', { hasText: 'Open dialog' })
    await press(trigger)
    const dialog = page.getByRole('dialog', { name: 'Notifications' })
    await expect(dialog).toBeVisible()
    await expect(dialog).toHaveAccessibleDescription('You are all caught up. Good job!')
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(page.locator('html')).toHaveCSS('overflow', 'hidden')
    await expect(s.getByText('Last change: open: trigger-press')).toBeAttached()

    await press(dialog.getByRole('button', { name: 'Close' }))
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
    await expect(s.getByText('Last change: close: close-press')).toBeVisible()

    await press(trigger)
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(s.getByText('Last change: close: escape-key')).toBeVisible()

    await press(trigger)
    await expect(dialog).toBeVisible()
    if (mobile) await page.touchscreen.tap(10, 600)
    else await page.mouse.click(10, 10)
    await expect(dialog).toBeHidden()
    await expect(s.getByText('Last change: close: outside-press')).toBeVisible()
  })

  test('nested dialog closes first on Escape and outside press, focus returns inside the parent', async ({
    demo,
    press,
    mobile,
  }) => {
    const page = await demo('dialog')
    await press(page.getByRole('button', { name: 'Edit profile' }))
    const parent = page.locator('[role="dialog"]').filter({ hasText: 'Edit profile' })
    await expect(parent).toBeVisible()
    const changeAvatar = parent.locator('button', { hasText: 'Change avatar' })
    await press(changeAvatar)
    const child = page.getByRole('dialog', { name: 'Change avatar' })
    await expect(child).toBeVisible()
    await expect(parent).toHaveAttribute('data-nested-dialog-open', '')
    await expect(child).toHaveAttribute('data-nested', '')

    await page.keyboard.press('Escape')
    await expect(child).toBeHidden()
    await expect(parent).toBeVisible()
    if (mobile) {
      await expect
        .poll(() => parent.evaluate((el) => el.contains(document.activeElement)))
        .toBe(true)
    } else {
      await expect(changeAvatar).toBeFocused()
    }
    await expect(parent).not.toHaveAttribute('data-nested-dialog-open', '')

    await press(changeAvatar)
    await expect(child).toBeVisible()
    if (mobile) await page.touchscreen.tap(10, 600)
    else await page.mouse.click(10, 10)
    await expect(child).toBeHidden()
    await expect(parent).toBeVisible()

    await press(parent.locator('button', { hasText: 'Save' }))
    await expect(parent).toBeHidden()
  })

  test('typing in the parent input works and Tab stays inside the dialog', async ({
    demo,
    mobile,
  }) => {
    test.skip(mobile, 'WebKit on iOS does not move focus to buttons with Tab')
    const page = await demo('dialog')
    await page.getByRole('button', { name: 'Edit profile' }).click()
    const parent = page.getByRole('dialog', { name: 'Edit profile' })
    const input = parent.getByRole('textbox')
    await expect(input).toBeFocused()
    await input.fill('Grace Hopper')
    await expect(input).toHaveValue('Grace Hopper')
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('Tab')
      await expect
        .poll(() => parent.evaluate((el) => el.contains(document.activeElement)))
        .toBe(true)
    }
  })

  test('controlled non-modal dialog leaves the page interactive', async ({ demo, press }) => {
    const page = await demo('dialog')
    const s = section(page, 'Controlled')
    await press(s.getByRole('button', { name: 'Open from outside' }))
    const dialog = page.getByRole('dialog', { name: 'Non-modal' })
    await expect(dialog).toBeVisible()
    await expect(s.getByText('State: open')).toBeVisible()
    await expect(dialog).not.toHaveAttribute('aria-modal', 'true')
    await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden')
    await press(dialog.getByRole('button', { name: 'Close' }))
    await expect(dialog).toBeHidden()
    await expect(s.getByText('State: closed')).toBeVisible()

    await press(s.getByRole('button', { name: 'Open from outside' }))
    await expect(dialog).toBeVisible()
    await press(page.getByRole('heading', { name: 'Detached triggers with payload' }))
    await expect(dialog).toBeHidden()
    await expect(s.getByText('State: closed')).toBeVisible()
  })

  test('detached triggers pass their payload and the handle opens imperatively', async ({
    demo,
    press,
  }) => {
    const page = await demo('dialog')
    const s = section(page, 'Detached')
    await press(s.getByRole('button', { name: 'Ada' }))
    await expect(page.getByRole('dialog', { name: 'Hello Ada' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
    await press(s.getByRole('button', { name: 'Grace' }))
    await expect(page.getByRole('dialog', { name: 'Hello Grace' })).toBeVisible()
    await press(page.getByRole('dialog').getByRole('button', { name: 'Close' }))
    await expect(s.getByRole('button', { name: 'Grace' })).toBeFocused()
    await press(s.getByRole('button', { name: 'handle.openWithPayload()' }))
    await expect(page.getByRole('dialog', { name: 'Hello imperative' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
  })

  test('preventUnmountOnClose keeps the popup until unmount() runs', async ({ demo, press }) => {
    const page = await demo('dialog')
    const s = section(page, 'preventUnmountOnClose')
    await press(s.getByRole('button', { name: 'Open' }))
    const dialog = page.getByRole('dialog', { name: 'Held close' })
    await expect(dialog).toBeVisible()
    await press(dialog.getByRole('button', { name: 'Close' }))
    await page.waitForTimeout(250)
    await expect(page.locator('.held')).toBeAttached()
    await expect(page.locator('.held')).toHaveCount(0, { timeout: 3000 })
  })
})
