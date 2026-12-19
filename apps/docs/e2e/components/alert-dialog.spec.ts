import { expect, test, exampleSection } from '../fixtures'

test.describe('Alert Dialog page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/alert-dialog')).text()
    expect(html).toContain('<h1 class="doc-title">Alert Dialog</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).not.toContain('role="alertdialog"')
    expect(html).not.toContain('role="dialog"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('the hero opens as a modal alertdialog and ignores outside presses', async ({
    visit,
    press,
  }) => {
    const page = await visit('/components/alert-dialog')
    const trigger = page.getByRole('button', { name: 'Discard draft' })
    await press(trigger)
    const dialog = page.getByRole('alertdialog', { name: 'Discard draft?' })
    await expect(dialog).toBeVisible()
    await expect(dialog).toHaveAttribute('aria-modal', 'true')
    await expect(dialog).toHaveAccessibleDescription(/You can’t undo this action/)
    await page.mouse.click(8, 8)
    await expect(dialog).toBeVisible()
    await press(dialog.getByRole('button', { name: 'Discard' }))
    await expect(dialog).toBeHidden()
  })

  test('keyboard: focus is trapped, Escape closes and focus returns', async ({
    visit,
    hasTouch,
  }) => {
    test.skip(hasTouch, 'keyboard flow')
    const page = await visit('/components/alert-dialog')
    const trigger = page.getByRole('button', { name: 'Discard draft' })
    await trigger.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('alertdialog', { name: 'Discard draft?' })
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(dialog.getByRole('button', { name: 'Discard' })).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('async action stays open until the request finishes', async ({ visit, press, hasTouch }) => {
    const page = await visit('/components/alert-dialog')
    await press(page.getByRole('button', { name: 'Delete preview deployments' }))
    const dialog = page.getByRole('alertdialog', { name: 'Delete 12 preview deployments?' })
    await expect(page.getByTestId('deployments-open')).toHaveText('open')
    await press(dialog.getByRole('button', { name: 'Delete' }))
    await expect(dialog.getByRole('button', { name: 'Deleting…' })).toBeDisabled()
    if (!hasTouch) {
      await page.keyboard.press('Escape')
      await expect(dialog).toBeVisible()
    }
    await expect(dialog).toBeHidden()
    await expect(page.getByTestId('deployments')).toHaveText('0')
    await expect(page.getByTestId('deployments-open')).toHaveText('closed')
    await expect(page.getByRole('button', { name: 'Delete preview deployments' })).toBeDisabled()
  })

  test('detached triggers pass their payload to the root', async ({ visit, press }) => {
    const page = await visit('/components/alert-dialog')
    const keys = page.getByRole('list', { name: 'API keys' })
    await press(page.getByRole('button', { name: 'Revoke Local CLI' }))
    const dialog = page.getByRole('alertdialog', { name: 'Revoke “Local CLI”?' })
    await expect(dialog).toBeVisible()
    await press(dialog.getByRole('button', { name: 'Cancel' }))
    await expect(dialog).toBeHidden()

    await press(page.getByRole('button', { name: 'Revoke Zapier' }))
    const zapier = page.getByRole('alertdialog', { name: 'Revoke “Zapier”?' })
    await press(zapier.getByRole('button', { name: 'Revoke key' }))
    await expect(zapier).toBeHidden()
    await expect(keys.getByRole('listitem')).toHaveCount(2)
    await expect(keys).not.toContainText('Zapier')
  })

  test('opens from a menu item', async ({ visit, press }) => {
    const page = await visit('/components/alert-dialog')
    const menuTrigger = page.getByRole('button', { name: 'Actions for Grace Hopper' })
    await press(menuTrigger)
    await press(page.getByRole('menuitem', { name: 'Remove from team…' }))
    await expect(page.getByRole('menu')).toBeHidden()
    const dialog = page.getByRole('alertdialog', { name: 'Remove Grace Hopper?' })
    await press(dialog.getByRole('button', { name: 'Remove' }))
    await expect(dialog).toBeHidden()
    await expect(page.getByText('Removed', { exact: true })).toBeVisible()
    await expect(menuTrigger).toBeFocused()
  })

  test('typed confirmation focuses the field and enables delete on a match', async ({
    visit,
    press,
  }) => {
    const page = await visit('/components/alert-dialog')
    await press(page.getByRole('button', { name: 'Delete repository' }))
    const dialog = page.getByRole('alertdialog', { name: 'Delete acme/storefront?' })
    const field = dialog.getByRole('textbox', { name: 'Type acme/storefront to confirm' })
    await expect(field).toBeFocused()
    const submit = dialog.getByRole('button', { name: 'Delete repository' })
    await expect(submit).toBeDisabled()
    await field.fill('acme/store')
    await expect(submit).toBeDisabled()
    await field.fill('acme/storefront')
    await press(submit)
    await expect(dialog).toBeHidden()
    await expect(page.getByTestId('repository')).toHaveText('deleted')
  })

  test('inside a dialog: stacks on top, Escape closes only the alert, toast undo works', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/alert-dialog')
    await press(page.getByRole('button', { name: 'Environment variables' }))
    const parent = page.getByRole('dialog', { name: 'Environment variables', includeHidden: true })
    await expect(parent).toBeVisible()

    if (!hasTouch) {
      await parent.getByRole('button', { name: 'Remove SENTRY_DSN' }).click()
      const alert = page.getByRole('alertdialog', { name: 'Remove SENTRY_DSN?' })
      await expect(alert).toHaveAttribute('data-nested', '')
      await expect(parent).toHaveAttribute('data-nested-dialog-open', '')
      await page.keyboard.press('Escape')
      await expect(alert).toBeHidden()
      await expect(parent).toBeVisible()
      await expect(parent).not.toHaveAttribute('data-nested-dialog-open')
    }

    await press(parent.getByRole('button', { name: 'Remove DATABASE_URL' }))
    const alert = page.getByRole('alertdialog', { name: 'Remove DATABASE_URL?' })
    await expect(page.locator('.dialog-backdrop')).toHaveCount(1)
    await press(alert.getByRole('button', { name: 'Remove' }))
    await expect(alert).toBeHidden()
    await expect(parent).not.toContainText('DATABASE_URL')
    // Safari focuses the popup itself when a button inside it is tapped.
    await expect.poll(() => parent.evaluate((el) => el.contains(document.activeElement))).toBe(true)

    const toast = page.locator('.toast', { hasText: 'DATABASE_URL removed' })
    await expect(toast).toBeVisible()
    await press(toast.getByRole('button', { name: 'Undo' }))
    await expect(parent).toBeVisible()
    await expect(parent.getByRole('listitem').first()).toContainText('DATABASE_URL')
  })

  test('examples show their template and the CSS they use', async ({ visit, press }) => {
    const page = await visit('/components/alert-dialog')
    const demo = exampleSection(page, 'detached-triggers')
    await press(demo.getByRole('tab', { name: 'CSS' }))
    const css = demo.getByRole('tabpanel')
    await expect(css).toContainText('.alert-dialog-key-list {')
    await expect(css).toContainText('.dialog-popup {')
    await expect(css).not.toContainText('.alert-dialog-parent')
  })
})
