import { expect, test } from '../fixtures'

test.describe('Toolbar page', () => {
  test('server HTML has the toolbars and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/toolbar')).text()
    expect(html).toContain('<h1 class="doc-title">Toolbar</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).toContain('role="toolbar"')
    expect(html).toContain('aria-orientation="vertical"')
    expect(html).not.toContain('role="menu"')
    expect(html).not.toContain('role="listbox"')
    expect(html).not.toContain('role="dialog"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('hero: toggles, alignment and font style the text', async ({ visit, press }) => {
    const page = await visit('/components/toolbar')
    const bar = page.getByRole('toolbar', { name: 'Formatting' })
    const text = page.getByTestId('editor-text')

    await press(bar.getByRole('button', { name: 'Bold' }))
    await press(bar.getByRole('button', { name: 'Italic' }))
    await expect(bar.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'true')
    await expect(text).toHaveAttribute('data-bold', 'true')
    await expect(text).toHaveAttribute('data-italic', 'true')

    await press(bar.getByRole('button', { name: 'Align center' }))
    await expect(text).toHaveAttribute('data-align', 'center')
    await expect(bar.getByRole('button', { name: 'Align left' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )

    await press(bar.getByRole('combobox', { name: 'Font' }))
    await press(page.getByRole('option', { name: 'Monospace' }))
    await expect(page.getByRole('listbox')).toHaveCount(0)
    await expect(text).toHaveAttribute('data-font', 'mono')
    await expect(bar.getByRole('combobox', { name: 'Font' })).toHaveText(/Monospace/)
  })

  test('hero: one tab stop and arrow keys across toggles, select and link', async ({
    visit,
    hasTouch,
  }) => {
    test.skip(hasTouch, 'keyboard flow')
    const page = await visit('/components/toolbar')
    const bar = page.getByRole('toolbar', { name: 'Formatting' })
    const bold = bar.getByRole('button', { name: 'Bold' })
    await expect(bold).toHaveAttribute('tabindex', '0')
    await expect(bar.getByRole('button', { name: 'Italic' })).toHaveAttribute('tabindex', '-1')

    await bold.focus()
    await page.keyboard.press('ArrowRight')
    await expect(bar.getByRole('button', { name: 'Italic' })).toBeFocused()
    await page.keyboard.press('End')
    await expect(bar.getByRole('link', { name: 'Edited 51m ago' })).toBeFocused()
    await page.keyboard.press('ArrowLeft')
    await expect(bar.getByRole('combobox', { name: 'Font' })).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    await expect(bold).toBeFocused()
    await page.keyboard.press('ArrowLeft')
    await expect(bar.getByRole('link', { name: 'Edited 51m ago' })).toBeFocused()
    await expect(bold).toHaveAttribute('tabindex', '-1')
  })

  test('menu triggers join the toolbar and run commands', async ({ visit, press, hasTouch }) => {
    const page = await visit('/components/toolbar')
    const bar = page.getByRole('toolbar', { name: 'Message actions' })
    await press(bar.getByRole('button', { name: 'Move to' }))
    await press(page.getByRole('menuitem', { name: 'Receipts' }))
    await expect(page.getByTestId('menu-action')).toHaveText('Moved to Receipts')
    await expect(page.getByRole('menu')).toHaveCount(0)

    if (!hasTouch) {
      await bar.getByRole('button', { name: 'Archive' }).focus()
      await page.keyboard.press('End')
      const more = bar.getByRole('button', { name: 'More actions' })
      await expect(more).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(page.getByRole('menuitem', { name: 'Add label' })).toHaveAttribute(
        'data-disabled',
        '',
      )
      await page.getByRole('menuitem', { name: 'Star' }).click()
      await expect(page.getByTestId('menu-action')).toHaveText('Starred')
      await expect(more).toBeFocused()
    }
  })

  test('tooltips show on focus and disabled buttons stay reachable', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/toolbar')
    const bar = page.getByRole('toolbar', { name: 'Document actions' })
    const undo = bar.getByRole('button', { name: 'Undo' })
    const redo = bar.getByRole('button', { name: 'Redo' })
    await expect(redo).toHaveAttribute('aria-disabled', 'true')

    await press(undo)
    await expect(page.getByTestId('tooltip-history')).toHaveText('2 edits, 1 undone')
    await expect(redo).not.toHaveAttribute('aria-disabled')

    if (!hasTouch) {
      await press(redo)
      await expect(page.getByTestId('tooltip-history')).toHaveText('3 edits, 0 undone')
      await undo.focus()
      await page.keyboard.press('ArrowRight')
      await expect(redo).toBeFocused()
      await expect(page.getByRole('tooltip', { name: /Nothing to redo/ })).toBeVisible()
      await page.keyboard.press('Enter')
      await expect(page.getByTestId('tooltip-history')).toHaveText('3 edits, 0 undone')
      await page.keyboard.press('ArrowRight')
      await expect(bar.getByRole('button', { name: 'Copy link' })).toBeFocused()
      await expect(page.getByRole('tooltip', { name: /Nothing to redo/ })).toHaveCount(0)
      await page.keyboard.press('Enter')
      await expect(page.getByTestId('tooltip-action')).toHaveText('Copy link')
    }
  })

  test('text input keeps arrow keys until the caret reaches an edge', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/toolbar')
    const bar = page.getByRole('toolbar', { name: 'Files' })
    const search = bar.getByRole('searchbox', { name: 'Search files' })
    const results = page.getByRole('list', { name: 'Results' })

    await press(bar.getByRole('button', { name: 'PDF' }))
    await expect(results.getByRole('listitem')).toHaveCount(2)
    await search.fill('invoice')
    await expect(results.getByRole('listitem')).toHaveCount(1)
    await expect(results).toContainText('Invoice 1042.pdf')
    await search.fill('zzz')
    await expect(results).toHaveText('No files match.')

    if (!hasTouch) {
      await search.fill('ab')
      await search.focus()
      await page.keyboard.press('End')
      await page.keyboard.press('ArrowLeft')
      await expect(search).toBeFocused()
      await page.keyboard.press('ArrowLeft')
      await expect(search).toBeFocused()
      await page.keyboard.press('ArrowLeft')
      await expect(bar.getByRole('button', { name: 'Images' })).toBeFocused()
    }
  })

  test('number field input steps with up and down and moves with left and right', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/toolbar')
    const bar = page.getByRole('toolbar', { name: 'View' })
    await press(bar.getByRole('button', { name: 'Zoom in' }))
    await expect(page.getByTestId('zoom')).toHaveText('125%')

    if (!hasTouch) {
      const input = bar.getByRole('textbox', { name: 'Zoom' })
      await input.focus()
      await page.keyboard.press('ArrowUp')
      await expect(page.getByTestId('zoom')).toHaveText('150%')
      await input.evaluate((el: HTMLInputElement) => el.setSelectionRange(0, 0))
      await page.keyboard.press('ArrowLeft')
      await expect(bar.getByRole('button', { name: 'Fit' })).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(page.getByTestId('zoom')).toHaveText('100%')
    }
  })

  test('disabled group items stay focusable, focusableWhenDisabled false is skipped', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/toolbar')
    const bar = page.getByRole('toolbar', { name: 'Comment' })
    const bold = bar.getByRole('button', { name: 'Bold' })
    const attach = bar.getByRole('button', { name: 'Attach' })
    await expect(bar.getByRole('group', { name: 'Formatting' })).toHaveAttribute(
      'data-disabled',
      '',
    )
    await expect(bold).toHaveAttribute('aria-disabled', 'true')
    await expect(attach).toBeDisabled()

    if (!hasTouch) {
      await bold.focus()
      await page.keyboard.press('ArrowRight')
      await page.keyboard.press('ArrowRight')
      await expect(bar.getByRole('button', { name: 'Insert link' })).toBeFocused()
      await page.keyboard.press('ArrowRight')
      await expect(bar.getByRole('button', { name: 'Copy text' })).toBeFocused()
    }

    await press(page.getByRole('switch', { name: 'Read-only' }))
    await expect(bold).not.toHaveAttribute('aria-disabled')
    await expect(attach).toBeEnabled()
    await expect(bar.getByRole('group', { name: 'Formatting' })).not.toHaveAttribute(
      'data-disabled',
    )
  })

  test('vertical toolbar uses up and down and stops at the ends', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/toolbar')
    const bar = page.getByRole('toolbar', { name: 'Tools' })
    await expect(bar).toHaveAttribute('aria-orientation', 'vertical')
    await expect(bar.getByRole('separator')).toHaveAttribute('aria-orientation', 'horizontal')
    await press(bar.getByRole('button', { name: 'Pen' }))
    await expect(page.getByTestId('canvas-tool')).toHaveText('Pen')

    if (!hasTouch) {
      await bar.getByRole('button', { name: 'Select' }).focus()
      await page.keyboard.press('ArrowUp')
      await expect(bar.getByRole('button', { name: 'Select' })).toBeFocused()
      await page.keyboard.press('ArrowDown')
      await expect(bar.getByRole('button', { name: 'Hand' })).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(page.getByTestId('canvas-tool')).toHaveText('Hand')
      await page.keyboard.press('End')
      await expect(bar.getByRole('button', { name: 'Reset tool' })).toBeFocused()
      await page.keyboard.press('ArrowDown')
      await expect(bar.getByRole('button', { name: 'Reset tool' })).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(page.getByTestId('canvas-tool')).toHaveText('Select')
    }
  })

  test('inside a dialog: menu, toast, tooltip and nested alert dialog', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/toolbar')
    await press(page.getByRole('button', { name: 'Edit post' }))
    const dialog = page.getByRole('dialog', { name: 'Edit post' })
    await expect(dialog).toBeVisible()
    const bar = dialog.getByRole('toolbar', { name: 'Post formatting' })
    const body = dialog.getByRole('textbox', { name: 'Post body' })

    await press(bar.getByRole('button', { name: 'Insert' }))
    await press(page.getByRole('menuitem', { name: 'Image' }))
    await expect(body).toHaveValue(/\[office-map\.png\]/)
    await expect(page.getByRole('heading', { name: 'Image inserted' })).toBeVisible()
    await expect(dialog).toBeVisible()

    await press(bar.getByRole('button', { name: 'Insert' }))
    await expect(page.getByRole('menu')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('menu')).toHaveCount(0)
    await expect(dialog).toBeVisible()

    if (!hasTouch) {
      await bar.getByRole('button', { name: 'Bold' }).hover()
      await expect(page.getByRole('tooltip', { name: /Bold/ })).toBeVisible()
    }
    await press(bar.getByRole('button', { name: 'Bold' }))
    await expect(body).toHaveAttribute('data-bold', 'true')

    await press(bar.getByRole('button', { name: 'Discard' }))
    const confirm = page.getByRole('alertdialog', { name: 'Discard changes?' })
    await expect(confirm).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(confirm).toBeHidden()
    await expect(dialog).toBeVisible()

    await press(bar.getByRole('button', { name: 'Discard' }))
    await press(confirm.getByRole('button', { name: 'Discard' }))
    await expect(confirm).toBeHidden()
    await expect(dialog).toBeHidden()

    await press(page.getByRole('button', { name: 'Edit post' }))
    await expect(dialog.getByRole('textbox', { name: 'Post body' })).not.toHaveValue(/office-map/)
    await press(dialog.getByRole('button', { name: 'Save' }))
    await expect(dialog).toBeHidden()
    await expect(page.getByRole('heading', { name: 'Post saved' })).toBeVisible()
  })
})
