import { expect, test } from '../fixtures'

test.describe('Menubar page', () => {
  test('server HTML has the menubars and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/menubar')).text()
    expect(html).toContain('<h1 class="doc-title">Menubar</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).toContain('role="menubar"')
    expect(html).not.toContain('role="menu"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('arrow keys move between menus and skip the disabled one', async ({ visit, hasTouch }) => {
    test.skip(hasTouch, 'keyboard flow')
    const page = await visit('/components/menubar')
    const bar = page.getByRole('menubar').first()
    const file = bar.getByRole('menuitem', { name: 'File' })
    await expect(file).toHaveAttribute('tabindex', '0')
    await expect(bar.getByRole('menuitem', { name: 'Edit' })).toHaveAttribute('tabindex', '-1')
    await expect(bar.getByRole('menuitem', { name: 'Help' })).toHaveAttribute('data-disabled', '')

    await file.focus()
    await page.keyboard.press('ArrowRight')
    await expect(bar.getByRole('menuitem', { name: 'Edit' })).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(page.getByRole('menuitem', { name: 'Undo' })).toBeFocused()
    await expect(bar).toHaveAttribute('data-has-submenu-open', '')

    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('menuitem', { name: 'Zoom in' })).toBeFocused()
    await expect(page.getByRole('menuitem', { name: 'Undo' })).toHaveCount(0)
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('menuitem', { name: 'New' })).toBeFocused()

    await page.keyboard.press('Escape')
    await expect(page.getByRole('menu')).toHaveCount(0)
    await expect(file).toBeFocused()
    await expect(bar).not.toHaveAttribute('data-has-submenu-open')
  })

  test('hovering another trigger switches the open menu', async ({ visit, hasTouch }) => {
    test.skip(hasTouch, 'hover only')
    const page = await visit('/components/menubar')
    const bar = page.getByRole('menubar').first()
    await bar.getByRole('menuitem', { name: 'File' }).click()
    await expect(page.getByRole('menuitem', { name: 'Print' })).toBeVisible()
    await bar.getByRole('menuitem', { name: 'View' }).hover()
    await expect(page.getByRole('menuitem', { name: 'Full screen' })).toBeVisible()
    await expect(page.getByRole('menuitem', { name: 'Print' })).toHaveCount(0)
    await page.getByRole('menuitem', { name: 'Layout' }).hover()
    await expect(page.getByRole('menuitem', { name: 'Two pages' })).toBeVisible()
  })

  test('checkbox and radio items update their models', async ({ visit, press }) => {
    const page = await visit('/components/menubar')
    await press(page.getByRole('menuitem', { name: 'View', exact: true }).nth(1))
    await press(page.getByRole('menuitemcheckbox', { name: 'Status bar' }))
    await press(page.getByRole('menuitemcheckbox', { name: 'Toolbar' }))
    await expect(page.getByTestId('panels')).toHaveText('sidebar, statusBar')
    await press(page.getByRole('menuitem', { name: /Zoom/ }))
    await press(page.getByRole('menuitemradio', { name: '150%' }))
    await expect(page.getByTestId('zoom')).toHaveText('150%')

    await press(page.getByRole('menuitem', { name: 'Appearance' }))
    await press(page.getByRole('menuitemradio', { name: 'Dark' }))
    await expect(page.getByTestId('theme')).toHaveText('dark')
  })

  test('vertical menubar navigates with up and down and opens to the side', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/menubar')
    const bar = page.locator('[role="menubar"][aria-orientation="vertical"]')
    await expect(bar).toHaveAttribute('data-orientation', 'vertical')
    if (!hasTouch) {
      await bar.getByRole('menuitem', { name: 'Projects' }).focus()
      await page.keyboard.press('ArrowDown')
      await expect(bar.getByRole('menuitem', { name: 'Team' })).toBeFocused()
      await page.keyboard.press('ArrowRight')
      await expect(page.getByRole('menuitem', { name: 'Invite members' })).toBeFocused()
      const trigger = await bar.getByRole('menuitem', { name: 'Team' }).boundingBox()
      const popup = await page.getByRole('menu').boundingBox()
      expect(popup!.x).toBeGreaterThan(trigger!.x + trigger!.width - 1)
      await page.keyboard.press('ArrowDown')
      await page.keyboard.press('Enter')
      await expect(page.getByTestId('vertical-command')).toHaveText('Manage roles')
    } else {
      await press(bar.getByRole('menuitem', { name: 'Billing' }))
      await press(page.getByRole('menuitem', { name: 'Invoices' }))
      await expect(page.getByTestId('vertical-command')).toHaveText('Invoices')
    }
  })

  test('non-modal menus leave the page interactive', async ({ visit, press, hasTouch }) => {
    const page = await visit('/components/menubar')
    const note = page.getByRole('textbox', { name: 'Note' })
    const bar = page.getByRole('menubar').filter({ has: page.getByText('Insert') })
    await expect(bar).not.toHaveAttribute('data-modal')
    await press(bar.getByRole('menuitem', { name: 'Insert' }))
    await press(page.getByRole('menuitem', { name: 'Signature' }))
    await expect(note).toHaveValue(/— Ada/)

    await press(bar.getByRole('menuitem', { name: 'Insert' }))
    await expect(page.getByRole('menu')).toBeVisible()
    const box = (await note.boundingBox())!
    const position = { x: box.width - 16, y: box.height - 16 }
    await (hasTouch ? note.tap({ position }) : note.click({ position }))
    await expect(page.getByRole('menu')).toHaveCount(0)
    await expect(note).toBeFocused()
  })

  test('disabling the menubar disables every trigger', async ({ visit, press }) => {
    const page = await visit('/components/menubar')
    const bar = page.getByRole('menubar').filter({ has: page.getByText('Share') })
    const share = bar.getByRole('menuitem', { name: 'Share' })
    await press(page.getByRole('switch', { name: 'Lock the document' }))
    for (const name of ['File', 'Edit', 'Share']) {
      await expect(bar.getByRole('menuitem', { name })).toHaveAttribute('data-disabled', '')
    }
    await share.click({ force: true })
    await expect(page.getByRole('menu')).toHaveCount(0)
    await press(page.getByRole('switch', { name: 'Lock the document' }))
    await press(share)
    await expect(page.getByRole('menuitem', { name: 'Copy link' })).toBeVisible()
  })

  test('menubar inside a dialog: escape order, nested dialog and toast', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/menubar')
    await press(page.getByRole('button', { name: 'Edit image' }))
    const dialog = page.getByRole('dialog', { name: 'cover.jpg' })
    await expect(dialog).toBeVisible()

    await press(dialog.getByRole('menuitem', { name: 'Image' }))
    await press(page.getByRole('menuitem', { name: 'Rotate right' }))
    await expect(dialog.getByTestId('image-rotation')).toHaveText('90°')

    await press(dialog.getByRole('menuitem', { name: 'Image' }))
    await expect(page.getByRole('menu')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('menu')).toHaveCount(0)
    await expect(dialog).toBeVisible()

    await press(dialog.getByRole('menuitem', { name: 'Export' }))
    await press(page.getByRole('menuitem', { name: 'Download as' }))
    await press(page.getByRole('menuitem', { name: 'WebP' }))
    const toast = page.getByText('cover.jpg is being saved as WebP.')
    await expect(toast).toBeVisible()
    await expect(dialog).toBeVisible()
    await (hasTouch ? toast.tap() : toast.hover())
    await press(page.getByRole('button', { name: 'Dismiss notification' }))
    await expect(toast).toBeHidden()
    await expect(dialog).toBeVisible()

    await press(dialog.getByRole('menuitem', { name: 'Image' }))
    await press(page.getByRole('menuitem', { name: 'Resize…' }))
    const resize = page.getByRole('dialog', { name: 'Resize image' })
    await expect(resize).toBeVisible()
    await resize.getByRole('spinbutton', { name: 'Width' }).fill('800')
    await resize.getByRole('spinbutton', { name: 'Height' }).fill('450')
    await press(resize.getByRole('button', { name: 'Apply' }))
    await expect(resize).toBeHidden()
    await expect(page.getByTestId('image-size')).toHaveText('800 × 450')

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })
})
