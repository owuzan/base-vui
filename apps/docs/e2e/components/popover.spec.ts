import { expect, test } from '../fixtures'

test.describe('Popover page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/popover')).text()
    expect(html).toContain('<h1 class="doc-title">Popover</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).not.toContain('role="dialog"')
    expect(html).not.toContain('data-base-ui-toast-viewport')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('the hero opens, updates and returns focus on Escape', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/popover')
    const trigger = page.getByRole('button', { name: 'Notifications, 3 unread' })
    await press(trigger)
    const popover = page.getByRole('dialog', { name: 'Notifications' })
    await expect(popover).toBeVisible()
    await expect(trigger).toHaveAttribute('data-popup-open', '')
    await expect(popover).toContainText('3 unread')
    await press(popover.getByRole('button', { name: 'Mark all as read' }))
    await expect(popover).toContainText("You're all caught up.")
    await expect(page.getByRole('button', { name: 'Notifications', exact: true })).toBeVisible()
    if (hasTouch) return
    await page.keyboard.press('Escape')
    await expect(popover).toBeHidden()
    await expect(page.getByRole('button', { name: 'Notifications', exact: true })).toBeFocused()
  })

  test('controlled popover closes after sending', async ({ visit, press }) => {
    const page = await visit('/components/popover')
    await press(page.getByRole('button', { name: 'Feedback' }))
    const popover = page.getByRole('dialog', { name: 'Send feedback' })
    await expect(page.getByTestId('feedback-open')).toHaveText('open')
    await popover.getByRole('textbox', { name: 'Feedback' }).fill('More examples')
    await press(popover.getByRole('button', { name: 'Send' }))
    await expect(popover).toBeHidden()
    await expect(page.getByTestId('feedback-open')).toHaveText('closed')
    await expect(page.getByTestId('feedback-sent')).toHaveText('More examples')
  })

  test('opens on hover and on press', async ({ visit, press, hasTouch }) => {
    const page = await visit('/components/popover')
    const trigger = page.getByRole('button', { name: 'Builds degraded' })
    const popover = page.getByRole('dialog', { name: 'System status' })
    if (hasTouch) {
      await press(trigger)
      await expect(popover).toBeVisible()
      return
    }
    await trigger.hover()
    await expect(popover).toBeVisible()
    await expect(popover).toContainText('Edge network')
    await page.mouse.move(0, 0)
    await expect(popover).toBeHidden()
  })

  test('detached triggers pass their payload', async ({ visit, press }) => {
    const page = await visit('/components/popover')
    await press(page.getByRole('button', { name: 'Grace Hopper' }))
    const grace = page.getByRole('dialog', { name: 'Grace Hopper' })
    await expect(grace).toContainText('grace@acme.dev')
    await expect(grace.getByRole('link', { name: 'Send email' })).toHaveAttribute(
      'href',
      'mailto:grace@acme.dev',
    )
    await press(page.getByRole('button', { name: 'Linus Torvalds' }))
    await expect(page.getByRole('dialog', { name: 'Linus Torvalds' })).toContainText(
      'Release manager',
    )
  })

  test('controlled trigger id moves the tour between triggers', async ({ visit, press }) => {
    const page = await visit('/components/popover')
    await press(page.getByRole('button', { name: 'Take the tour' }))
    await expect(page.getByRole('dialog', { name: 'Deploy' })).toBeVisible()
    await expect(page.getByTestId('tour-trigger')).toHaveText('tour-deploy')
    await press(page.getByRole('dialog', { name: 'Deploy' }).getByRole('button', { name: 'Next' }))
    const logs = page.getByRole('dialog', { name: 'Logs' })
    await expect(logs).toContainText('2 of 3')
    await expect(page.getByTestId('tour-trigger')).toHaveText('tour-logs')
    await expect(page.locator('#tour-logs')).toHaveAttribute('data-popup-open', '')
    await press(logs.getByRole('button', { name: 'Done' }))
    await expect(logs).toBeHidden()
    await expect(page.getByTestId('tour-trigger')).toHaveText('nothing')
  })

  test('the viewport animates content between triggers', async ({ visit, press }) => {
    const page = await visit('/components/popover')
    await press(page.getByRole('button', { name: 'Account' }))
    await expect(page.getByRole('dialog', { name: 'Ada Lovelace' })).toBeVisible()
    await press(page.getByRole('button', { name: 'Storage' }))
    const storage = page.getByRole('dialog', { name: 'Storage' })
    await expect(storage).toContainText('36 GB of 50 GB')
    await expect(storage.locator('[data-activation-direction]')).toHaveAttribute(
      'data-activation-direction',
      /right/,
    )
    await expect(storage.getByRole('meter', { name: 'Storage used' })).toHaveAttribute(
      'aria-valuenow',
      '72',
    )
  })

  test('a toast stays interactive above a modal popover', async ({ visit, press }) => {
    const page = await visit('/components/popover')
    await press(page.getByRole('button', { name: 'Share preview' }))
    const popover = page.getByRole('dialog', { name: 'Share preview' })
    await press(popover.getByRole('button', { name: 'Copy' }))
    const toast = page.getByRole('dialog', { name: 'Link copied' })
    await expect(toast).toBeVisible()
    await toast.hover()
    await press(toast.getByRole('button', { name: 'Dismiss notification' }))
    await expect(toast).toBeHidden()
    await expect(popover).toBeVisible()
    await press(popover.getByRole('button', { name: 'Close' }))
    await expect(popover).toBeHidden()
  })

  test('inside a dialog, Escape closes one layer at a time', async ({ visit, press, hasTouch }) => {
    const page = await visit('/components/popover')
    await press(page.getByRole('button', { name: 'Share project' }))
    const dialog = page.getByRole('dialog', { name: 'Share project' })
    await press(dialog.getByRole('button', { name: 'Link settings' }))
    const popover = page.getByRole('dialog', { name: 'Link settings' })
    await press(popover.getByRole('combobox', { name: 'Link expires' }))
    await press(page.getByRole('option', { name: 'In 30 days' }))
    await expect(page.getByTestId('link-expiry')).toHaveText('Expires: In 30 days')
    await expect(popover).toBeVisible()
    if (hasTouch) return
    await popover.getByRole('combobox', { name: 'Link expires' }).click()
    await expect(page.getByRole('listbox')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('listbox')).toBeHidden()
    await expect(popover).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(popover).toBeHidden()
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })
})
