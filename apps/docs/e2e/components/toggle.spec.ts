import { expect, test } from '../fixtures'

test.describe('Toggle page', () => {
  test('server HTML has the toggles and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/toggle')).text()
    expect(html).toContain('<h1 class="doc-title">Toggle</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).toContain('aria-label="Favorite"')
    expect(html).toContain('aria-pressed="false"')
    expect(html).not.toContain('role="dialog"')
    expect(html).not.toContain('role="alertdialog"')
    expect(html).not.toContain('role="tooltip"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('hero: pressing toggles aria-pressed and data-pressed', async ({ visit, press }) => {
    const page = await visit('/components/toggle')
    const favorite = page.getByRole('button', { name: 'Favorite' })
    await expect(favorite).toHaveAttribute('aria-pressed', 'false')
    await press(favorite)
    await expect(favorite).toHaveAttribute('aria-pressed', 'true')
    await expect(favorite).toHaveAttribute('data-pressed', '')
    await press(favorite)
    await expect(favorite).toHaveAttribute('aria-pressed', 'false')
    await expect(favorite).not.toHaveAttribute('data-pressed')
  })

  test('hero: Enter and Space toggle from the keyboard', async ({ visit, hasTouch }) => {
    test.skip(hasTouch, 'keyboard flow')
    const page = await visit('/components/toggle')
    const favorite = page.getByRole('button', { name: 'Favorite' })
    await favorite.focus()
    await page.keyboard.press('Enter')
    await expect(favorite).toHaveAttribute('aria-pressed', 'true')
    await page.keyboard.press('Space')
    await expect(favorite).toHaveAttribute('aria-pressed', 'false')
  })

  test('controlled: v-model:pressed drives the readout', async ({ visit, press }) => {
    const page = await visit('/components/toggle')
    const mute = page.getByRole('button', { name: 'Mute microphone' })
    const camera = page.getByRole('button', { name: 'Turn off camera' })
    await expect(page.getByTestId('microphone')).toHaveText('live')
    await expect(camera).toHaveAttribute('aria-pressed', 'true')
    await press(mute)
    await expect(mute).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByTestId('microphone')).toHaveText('muted')
    await press(camera)
    await expect(page.getByTestId('camera')).toHaveText('on')
  })

  test('tooltips: icon toggles show their name and change the code view', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/toggle')
    const options = page.getByRole('group', { name: 'View options' })
    const code = page.getByRole('region', { name: 'format-price.ts' })
    const whitespace = options.getByRole('button', { name: 'Show whitespace' })
    await press(whitespace)
    await expect(whitespace).toHaveAttribute('aria-pressed', 'true')
    await expect(code).toContainText('export·function')
    await press(options.getByRole('button', { name: 'Word wrap' }))
    await expect(code).toHaveAttribute('data-wrap', '')

    if (!hasTouch) {
      await options.getByRole('button', { name: 'Line numbers' }).hover()
      await expect(page.getByRole('tooltip')).toHaveText(/Line numbers/)
    }
  })

  test('disabled: toggles past the pin limit are disabled', async ({ visit, press }) => {
    const page = await visit('/components/toggle')
    const projects = page.getByRole('list', { name: 'Projects' })
    const data = projects.getByRole('button', { name: 'Pin Data warehouse' })
    await expect(page.getByTestId('pinned')).toHaveText('2')
    await expect(data).toBeEnabled()
    await press(projects.getByRole('button', { name: 'Pin Mobile app' }))
    await expect(page.getByTestId('pinned')).toHaveText('3')
    await expect(data).toBeDisabled()
    await expect(data).toHaveAttribute('data-disabled', '')
    await press(projects.getByRole('button', { name: 'Pin Marketing site' }))
    await expect(data).toBeEnabled()
  })

  test('confirm: canceling keeps the toggle off until the dialog is accepted', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/toggle')
    const share = page.getByRole('button', { name: 'Public link' })
    await press(share)
    const dialog = page.getByRole('alertdialog', { name: 'Make the report public?' })
    await expect(page.getByTestId('sharing')).toHaveText('Only invited people can view')
    await press(dialog.getByRole('button', { name: 'Keep private' }))
    await expect(dialog).toHaveCount(0)
    await expect(share).toHaveAttribute('aria-pressed', 'false')
    // Safari does not focus a tapped button, so focus returns to where it was before.
    if (!hasTouch) await expect(share).toBeFocused()

    await press(share)
    await press(page.getByRole('button', { name: 'Share publicly' }))
    await expect(page.getByRole('alertdialog')).toHaveCount(0)
    await expect(share).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByTestId('sharing')).toHaveText('Anyone with the link can view')

    await press(share)
    await expect(share).toHaveAttribute('aria-pressed', 'false')
    await expect(page.getByRole('alertdialog')).toHaveCount(0)
  })

  test('custom element: div toggles have button semantics', async ({ visit, press, hasTouch }) => {
    const page = await visit('/components/toggle')
    const backups = page.getByRole('button', { name: 'Daily backups' })
    const analytics = page.getByRole('button', { name: 'Advanced analytics' })
    expect(await analytics.evaluate((el) => el.tagName)).toBe('DIV')
    await expect(analytics).toHaveAttribute('tabindex', '0')
    await expect(analytics).toHaveAccessibleDescription(/Funnels, retention/)
    await expect(backups).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByTestId('addons-total')).toHaveText('$5/mo')
    await press(analytics)
    await expect(page.getByTestId('addons-total')).toHaveText('$17/mo')

    if (!hasTouch) {
      await backups.focus()
      await page.keyboard.press('Enter')
      await expect(backups).toHaveAttribute('aria-pressed', 'false')
      await page.keyboard.press('Space')
      await expect(backups).toHaveAttribute('aria-pressed', 'true')
      await expect(page.getByTestId('addons-total')).toHaveText('$17/mo')
    }
  })

  test('dialog: toggles work and a toast shows while the modal is open', async ({
    visit,
    press,
    dismissToast,
  }) => {
    const page = await visit('/components/toggle')
    await press(page.getByRole('button', { name: 'New post' }))
    const dialog = page.getByRole('dialog', { name: 'New post' })
    const pin = dialog.getByRole('button', { name: 'Pin to profile' })
    await press(pin)
    await expect(pin).toHaveAttribute('aria-pressed', 'true')

    await press(dialog.getByRole('button', { name: 'Save draft' }))
    const toast = page.getByRole('dialog', { name: 'Draft saved' })
    await expect(toast).toContainText('You can finish it later.')
    await expect(dialog).toBeVisible()
    await dismissToast(toast)
    await expect(toast).toBeHidden()
    await expect(dialog).toBeVisible()

    await press(dialog.getByRole('button', { name: 'Publish' }))
    await expect(dialog).toHaveCount(0)
    await expect(
      page.locator('.toast-description', { hasText: 'Pinned to your profile.' }),
    ).toBeVisible()
  })

  test('dialog: Escape closes the tooltip, then the dialog', async ({ visit, hasTouch }) => {
    test.skip(hasTouch, 'keyboard flow')
    const page = await visit('/components/toggle')
    const trigger = page.getByRole('button', { name: 'New post' })
    await trigger.click()
    const dialog = page.getByRole('dialog', { name: 'New post' })
    const replies = dialog.getByRole('button', { name: 'Allow replies' })
    await expect(dialog.getByRole('textbox', { name: 'Post text' })).toBeFocused()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await expect(replies).toBeFocused()
    await expect(page.getByRole('tooltip')).toHaveText('Allow replies')
    await page.keyboard.press('Escape')
    await expect(page.getByRole('tooltip')).toHaveCount(0)
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Space')
    await expect(replies).toHaveAttribute('aria-pressed', 'false')
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })
})
