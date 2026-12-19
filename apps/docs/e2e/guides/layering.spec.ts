import { expect, test } from '../fixtures'

test.describe('Layering guide', () => {
  test('server HTML has the guide and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/guides/layering')).text()
    expect(html).toContain('<h1 class="doc-title">Layering</h1>')
    expect(html).toContain('Stacking order')
    expect(html).toContain('class="shiki')
    expect(html).not.toContain('role="dialog"')
    expect(html).not.toContain('role="listbox"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('Escape closes popups inside a dialog one layer at a time', async ({ visit, press }) => {
    const page = await visit('/guides/layering')
    await press(page.getByRole('button', { name: 'Deploy settings' }))
    const dialog = page.getByRole('dialog', { name: 'Deploy settings' })
    await expect(dialog).toBeVisible()

    await press(dialog.getByRole('combobox', { name: 'Region' }))
    await expect(page.getByRole('listbox')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('listbox')).toHaveCount(0)
    await expect(dialog).toBeVisible()

    await press(dialog.getByRole('button', { name: 'About regions' }))
    const help = page.getByRole('dialog', { name: 'Regions' })
    await expect(help).toBeVisible()
    await press(help)
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(help).toHaveCount(0)
    await expect(dialog).toBeVisible()
    await expect(page.getByTestId('layering-closed-by')).toHaveText('not closed yet')

    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(page.getByTestId('layering-closed-by')).toHaveText('escape-key')
  })

  test('nested dialogs push their parents back and close from the top', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/guides/layering')
    await press(page.getByRole('button', { name: 'Billing' }))
    // A modal dialog hides the dialogs beneath it from assistive technology.
    const billing = page.getByRole('dialog', { name: 'Billing', includeHidden: true })
    await press(billing.getByRole('button', { name: 'Change plan' }))
    const change = page.getByRole('dialog', { name: 'Change plan', includeHidden: true })
    await expect(billing).toHaveAttribute('data-nested-dialog-open', '')
    await expect(change).toHaveAttribute('data-nested', '')

    await press(change.getByRole('button', { name: 'Continue' }))
    const confirm = page.getByRole('alertdialog', { name: 'Switch to Team?' })
    await expect(confirm).toBeVisible()
    await expect(billing).toHaveCSS('--nested-dialogs', '2')
    await press(confirm.getByRole('button', { name: 'Switch plan' }))
    await expect(confirm).toHaveCount(0)
    await expect(page.getByTestId('layering-plan')).toHaveText('Team')
    await expect(change).toHaveCount(0)
    await expect(billing).not.toHaveAttribute('data-nested-dialog-open')
    if (!hasTouch) await expect(billing.getByRole('button', { name: 'Change plan' })).toBeFocused()

    await press(billing.getByRole('button', { name: 'Change plan' }))
    await expect(change).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(change).toHaveCount(0)
    await expect(billing).toBeVisible()
  })

  test('a modal popover keeps outside presses from reaching the page', async ({
    visit,
    hasTouch,
  }) => {
    test.skip(hasTouch, 'outside presses are checked with a mouse')
    const page = await visit('/guides/layering')
    const filters = page.getByRole('button', { name: 'Filters' })
    const add = page.getByRole('button', { name: 'Add task', includeHidden: true })
    const tasks = page.getByTestId('layering-tasks')

    await filters.click()
    await expect(page.getByRole('dialog', { name: 'Filters' })).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('data-base-ui-scroll-locked', '')
    await add.click()
    await expect(page.getByRole('dialog', { name: 'Filters' })).toHaveCount(0)
    await expect(tasks).toHaveText('0')

    await page.getByRole('switch').click()
    await filters.click()
    await expect(page.getByRole('dialog', { name: 'Filters' })).toBeVisible()
    await expect(page.locator('html')).not.toHaveAttribute('data-base-ui-scroll-locked')
    await add.click()
    await expect(page.getByRole('dialog', { name: 'Filters' })).toHaveCount(0)
    await expect(tasks).toHaveText('1')
  })

  test('toasts stay interactive over a modal dialog', async ({ visit, press }) => {
    const page = await visit('/guides/layering')
    await press(page.getByRole('button', { name: 'API keys' }))
    const dialog = page.getByRole('dialog', { name: 'API keys' })
    await press(dialog.getByRole('button', { name: 'Revoke Staging key' }))
    await expect(page.getByTestId('layering-keys')).toHaveText('2')

    const toast = page.getByRole('dialog', { name: 'Staging key revoked' })
    await press(toast.getByRole('button', { name: 'Undo' }))
    await expect(page.getByTestId('layering-keys')).toHaveText('3')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('listitem').nth(1)).toContainText('Staging')
  })

  test('the modal table scrolls inside its scroll area on narrow screens', async ({ visit }) => {
    const page = await visit('/guides/layering')
    await page.setViewportSize({ width: 390, height: 800 })
    const viewport = page.locator('.layering-table .scroll-area-viewport')
    await expect(viewport.getByRole('table')).toBeVisible()
    expect(await viewport.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  })
})
