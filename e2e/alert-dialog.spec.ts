import { expect, section, test } from './fixtures'

test.describe('AlertDialog', () => {
  test('opens, ignores backdrop presses and closes with Cancel returning focus', async ({
    demo,
    press,
    mobile,
  }) => {
    const page = await demo('alert-dialog')
    const trigger = page.getByRole('button', { name: 'Discard draft' })
    await press(trigger)
    const dialog = page.getByRole('alertdialog', { name: 'Discard draft?' })
    await expect(dialog).toBeVisible()
    await expect(dialog).toHaveAttribute('aria-modal', 'true')
    await expect(dialog).toHaveAccessibleDescription("You can't undo this action.")

    if (mobile) await page.touchscreen.tap(5, 600)
    else await page.mouse.click(5, 5)
    await expect(dialog).toBeVisible()

    await press(dialog.getByRole('button', { name: 'Cancel' }))
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('Escape closes and Discard runs the action', async ({ demo, press }) => {
    const page = await demo('alert-dialog')
    const trigger = page.getByRole('button', { name: 'Discard draft' })
    await press(trigger)
    const dialog = page.getByRole('alertdialog', { name: 'Discard draft?' })
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()

    await press(trigger)
    await press(dialog.getByRole('button', { name: 'Discard' }))
    await expect(dialog).toBeHidden()
    await expect(page.getByText('Draft discarded.')).toBeVisible()
    await expect(trigger).toBeDisabled()
    await press(page.getByRole('button', { name: 'Reset' }))
    await expect(trigger).toBeEnabled()
  })

  test('focus is trapped inside the dialog', async ({ demo, press, mobile }) => {
    test.skip(mobile, 'WebKit on iOS does not move focus to buttons with Tab')
    const page = await demo('alert-dialog')
    await press(page.getByRole('button', { name: 'Discard draft' }))
    const dialog = page.getByRole('alertdialog', { name: 'Discard draft?' })
    await expect(dialog).toBeVisible()
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('Tab')
      await expect
        .poll(() => dialog.evaluate((el) => el.contains(document.activeElement)))
        .toBe(true)
    }
  })

  test('detached trigger and handle open the shared dialog with a payload', async ({
    demo,
    press,
  }) => {
    const page = await demo('alert-dialog')
    const s = section(page, 'Detached')
    await press(s.getByRole('button', { name: 'Delete report.pdf' }))
    const dialog = page.getByRole('alertdialog', { name: 'Delete report.pdf?' })
    await expect(dialog).toBeVisible()
    await press(dialog.getByRole('button', { name: 'Cancel' }))
    await expect(dialog).toBeHidden()

    await press(s.getByRole('button', { name: "handle.openWithPayload('notes.txt')" }))
    const notes = page.getByRole('alertdialog', { name: 'Delete notes.txt?' })
    await expect(notes).toBeVisible()
    await press(notes.getByRole('button', { name: 'Delete' }))
    await expect(notes).toBeHidden()
  })
})
