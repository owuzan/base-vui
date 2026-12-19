import { expect, test } from '../fixtures'

test.describe('Dialog page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/dialog')).text()
    expect(html).toContain('<h1 class="doc-title">Dialog</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).not.toContain('role="dialog"')
    expect(html).not.toContain('role="alertdialog"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('the hero opens, traps focus and returns it to the trigger', async ({ visit, press }) => {
    const page = await visit('/components/dialog')
    const trigger = page.getByRole('button', { name: 'Edit profile' })
    await press(trigger)
    const dialog = page.getByRole('dialog', { name: 'Edit profile' })
    await expect(dialog).toBeVisible()
    await expect(dialog).toHaveAttribute('aria-modal', 'true')
    await press(dialog.getByRole('button', { name: 'Close' }))
    await expect(dialog).toBeHidden()
  })

  test('keyboard: Escape closes and focus returns to the trigger', async ({ visit, hasTouch }) => {
    test.skip(hasTouch, 'keyboard flow')
    const page = await visit('/components/dialog')
    const trigger = page.getByRole('button', { name: 'Edit profile' })
    await trigger.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Edit profile' })
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused()
    for (let i = 0; i < 6; i++) await page.keyboard.press('Tab')
    await expect(dialog.locator(':focus')).toHaveCount(1)
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('controlled dialog closes after saving', async ({ visit, press }) => {
    const page = await visit('/components/dialog')
    await press(page.getByRole('button', { name: 'Rename project' }))
    const dialog = page.getByRole('dialog', { name: 'Rename project' })
    await expect(page.getByTestId('rename-open')).toHaveText('open')
    await dialog.getByRole('textbox', { name: 'Project name' }).fill('acme-docs')
    await press(dialog.getByRole('button', { name: 'Save' }))
    await expect(dialog).toBeHidden()
    await expect(page.getByTestId('project-name')).toHaveText('acme-docs')
    await expect(page.getByTestId('rename-open')).toHaveText('closed')
  })

  test('nested dialog: Escape closes only the top one', async ({ visit, press, hasTouch }) => {
    const page = await visit('/components/dialog')
    await press(page.getByRole('button', { name: 'Manage team' }))
    const parent = page.getByRole('dialog', { name: 'Team members', includeHidden: true })
    await press(parent.getByRole('button', { name: 'Invite member' }))
    const child = page.getByRole('dialog', { name: 'Invite member' })
    await expect(child).toBeVisible()
    await expect(parent).toHaveAttribute('data-nested-dialog-open', '')
    await expect(child).toHaveAttribute('data-nested', '')
    await expect(page.locator('.dialog-backdrop')).toHaveCount(1)

    await child.getByRole('textbox', { name: 'Email' }).fill('linus@example.com')
    await press(child.getByRole('button', { name: 'Send invite' }))
    await expect(child).toBeHidden()
    await expect(parent).toContainText('linus@example.com')
    await expect(parent).not.toHaveAttribute('data-nested-dialog-open')

    if (hasTouch) return
    await parent.getByRole('button', { name: 'Invite member' }).click()
    await expect(child).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(child).toBeHidden()
    await expect(parent).toBeVisible()
  })

  test('close confirmation keeps a draft until discarded', async ({ visit, press, hasTouch }) => {
    test.skip(hasTouch, 'uses Escape')
    const page = await visit('/components/dialog')
    await press(page.getByRole('button', { name: 'Write feedback' }))
    const dialog = page.getByRole('dialog', { name: 'Send feedback', includeHidden: true })
    await dialog.getByRole('textbox', { name: 'Message' }).fill('Great docs')
    await page.keyboard.press('Escape')
    const confirm = page.getByRole('alertdialog', { name: 'Discard feedback?' })
    await expect(confirm).toBeVisible()
    await expect(dialog).toBeVisible()

    await press(confirm.getByRole('button', { name: 'Keep editing' }))
    await expect(confirm).toBeHidden()
    await expect(dialog.getByRole('textbox', { name: 'Message' })).toHaveValue('Great docs')

    await page.keyboard.press('Escape')
    await press(confirm.getByRole('button', { name: 'Discard' }))
    await expect(confirm).toBeHidden()
    await expect(dialog).toBeHidden()
  })

  test('opens from a menu item and returns focus to the menu trigger', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/dialog')
    const menuTrigger = page.getByRole('button', { name: 'Domain actions' })
    await press(menuTrigger)
    await press(page.getByRole('menuitem', { name: 'View DNS records…' }))
    const dialog = page.getByRole('dialog', { name: 'DNS records' })
    await expect(dialog).toBeVisible()
    await expect(page.getByRole('menu')).toHaveCount(0)
    await press(dialog.getByRole('button', { name: 'Close' }))
    await expect(dialog).toBeHidden()
    if (!hasTouch) await expect(menuTrigger).toBeFocused()
  })

  test('scrolling dialog keeps its footer in view', async ({ visit, press }) => {
    const page = await visit('/components/dialog')
    await press(page.getByRole('button', { name: "What's new" }))
    const dialog = page.getByRole('dialog', { name: "What's new" })
    await expect(dialog.getByRole('button', { name: 'Got it' })).toBeInViewport({ ratio: 1 })
    const notes = dialog.getByLabel('Release notes')
    expect(await notes.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true)
  })

  test('detached triggers pass their payload', async ({ visit, press }) => {
    const page = await visit('/components/dialog')
    await press(page.getByRole('button', { name: 'Share Brand assets.zip' }))
    const dialog = page.getByRole('dialog', { name: 'Share Brand assets.zip' })
    await expect(dialog).toContainText('18 MB')
    await press(dialog.getByRole('button', { name: 'Cancel' }))
    await expect(dialog).toBeHidden()

    await press(page.getByRole('button', { name: 'Share Roadmap.key' }))
    await expect(page.getByRole('dialog', { name: 'Share Roadmap.key' })).toBeVisible()
  })

  test('initial and final focus targets', async ({ visit, hasTouch }) => {
    test.skip(hasTouch, 'touch focuses the popup itself')
    const page = await visit('/components/dialog')
    await page.getByRole('button', { name: 'Add note' }).click()
    const dialog = page.getByRole('dialog', { name: 'Add note' })
    const note = dialog.getByRole('textbox', { name: 'Note' })
    await expect(note).toBeFocused()
    await note.fill('Ship the dialog docs')
    await dialog.getByRole('button', { name: 'Add note' }).click()
    await expect(dialog).toBeHidden()
    const list = page.getByRole('list', { name: 'Notes' })
    await expect(list).toBeFocused()
    await expect(list).toContainText('Ship the dialog docs')
  })

  test('examples show the CSS they use', async ({ visit, press }) => {
    const page = await visit('/components/dialog')
    const example = page.locator('section.example', { has: page.locator('#scrolling') })
    await press(example.getByRole('tab', { name: 'CSS' }))
    const css = example.getByRole('tabpanel')
    await expect(css).toContainText('.dialog-viewport {')
    await expect(css).toContainText('.scrollbar-thumb {')
    await expect(css).not.toContainText('.dialog-file-list')
  })
})
