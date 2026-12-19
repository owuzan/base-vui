import { expect, test } from '../fixtures'

test.describe('Menu page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/menu')).text()
    expect(html).toContain('<h1 class="doc-title">Menu</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).not.toContain('role="menu"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('checkbox and radio items update their models and keep the menu open', async ({
    visit,
    press,
  }) => {
    const page = await visit('/components/menu')
    await press(page.getByRole('button', { name: 'View', exact: true }))
    const menu = page.getByRole('menu')
    await press(menu.getByRole('menuitemcheckbox', { name: 'Status bar' }))
    await press(menu.getByRole('menuitemcheckbox', { name: 'Minimap' }))
    await press(menu.getByRole('menuitemradio', { name: 'Compact' }))
    await expect(menu).toBeVisible()
    await expect(menu.getByRole('menuitemcheckbox', { name: 'Minimap' })).toHaveAttribute(
      'aria-checked',
      'false',
    )
    await expect(page.getByTestId('panels')).toHaveText('breadcrumbs, statusBar')
    await expect(page.getByTestId('density')).toHaveText('compact')
  })

  test('submenus open from the keyboard and run their items', async ({ visit, hasTouch }) => {
    test.skip(hasTouch, 'keyboard flow')
    const page = await visit('/components/menu')
    const trigger = page.getByRole('button', { name: 'Document', exact: true })
    await trigger.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('menuitem', { name: 'Duplicate' })).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(page.getByRole('menuitem', { name: 'Move to' })).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('menuitem', { name: 'Drafts' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('menuitem', { name: 'Drafts' })).toBeHidden()
    await expect(page.getByRole('menuitem', { name: 'Move to' })).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('document-action')).toHaveText('Moved to Q3 planning')
    await expect(page.getByRole('menu')).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('hover opens the resources menu with real links', async ({ visit, hasTouch }) => {
    test.skip(hasTouch, 'hover only')
    const page = await visit('/components/menu')
    await page.getByRole('button', { name: 'Resources' }).hover()
    const link = page.getByRole('menuitem', { name: 'Source on GitHub' })
    await expect(link).toBeVisible()
    await expect(link).toHaveAttribute('href', 'https://github.com/mui/base-ui')
  })

  test('filtering narrows the list and keeps the highlight in view', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/menu')
    await press(page.getByRole('button', { name: 'Move to project' }))
    const input = page.getByRole('searchbox', { name: 'Search projects' })
    await input.fill('site')
    await expect(page.getByRole('menuitem')).toHaveText(['docs-site', 'marketing-site'])
    await input.fill('nothing')
    await expect(page.getByRole('status').filter({ hasText: 'No projects found.' })).toBeVisible()
    await press(page.getByRole('button', { name: 'Clear search' }))
    await expect(page.getByRole('menuitem')).toHaveCount(16)
    if (!hasTouch) {
      await input.focus()
      for (let i = 0; i < 16; i++) await page.keyboard.press('ArrowDown')
      const last = page.getByRole('menuitem', { name: 'support-portal' })
      await expect(last).toHaveAttribute('data-highlighted', '')
      await expect(last).toBeInViewport({ ratio: 1 })
      await page.keyboard.press('Enter')
    } else {
      await press(page.getByRole('menuitem', { name: 'api-gateway' }))
    }
    await expect(page.getByTestId('project')).toHaveText(
      hasTouch ? 'api-gateway' : 'support-portal',
    )
  })

  test('detached triggers share one menu and pass their row', async ({ visit, press }) => {
    const page = await visit('/components/menu')
    await press(page.getByRole('button', { name: 'Actions for brand-assets.zip' }))
    await press(page.getByRole('menuitem', { name: 'Download' }))
    await expect(page.getByTestId('file-action')).toHaveText('Download brand-assets.zip')
    await press(page.getByRole('button', { name: 'Actions for roadmap.md' }))
    await press(page.getByRole('menuitem', { name: 'Rename' }))
    await expect(page.getByTestId('file-action')).toHaveText('Rename roadmap.md')
  })

  test('a menu item opens a dialog that outlives the menu', async ({ visit, press }) => {
    const page = await visit('/components/menu')
    await press(page.getByRole('button', { name: 'Project', exact: true }))
    await press(page.getByRole('menuitem', { name: 'Delete project…' }))
    const dialog = page.getByRole('dialog', { name: 'Delete project?' })
    await expect(dialog).toBeVisible()
    await expect(page.getByRole('menu')).toHaveCount(0)
    await press(dialog.getByRole('button', { name: 'Delete', exact: true }))
    await expect(dialog).toBeHidden()
    await expect(page.getByTestId('project-status')).toHaveText('deleted')
  })

  test('menus inside a dialog: escape order, submenu radio and toast above the modal', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/menu')
    await press(page.getByRole('button', { name: 'Manage members' }))
    const dialog = page.getByRole('dialog', { name: 'Members' })
    await press(dialog.getByRole('button', { name: 'Actions for Grace Hopper' }))
    await press(page.getByRole('menuitem', { name: 'Change role' }))
    await press(page.getByRole('menuitemradio', { name: 'Admin' }))
    await expect(dialog.getByText('Admin')).toHaveCount(2)
    await expect(dialog).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(page.getByRole('menuitemradio')).toHaveCount(0)
    await expect(page.getByRole('menuitem', { name: 'Change role' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('menu')).toHaveCount(0)
    await expect(dialog).toBeVisible()

    await press(dialog.getByRole('button', { name: 'Actions for Alan Turing' }))
    await press(page.getByRole('menuitem', { name: 'Copy invite link' }))
    const toast = page.getByText('Share it with Alan Turing to rejoin.')
    await expect(toast).toBeVisible()
    await expect(dialog).toBeVisible()
    await (hasTouch ? toast.tap() : toast.hover())
    await press(page.getByRole('button', { name: 'Dismiss notification' }))
    await expect(toast).toBeHidden()
    await expect(dialog).toBeVisible()

    await press(dialog.getByRole('button', { name: 'Actions for Ada Lovelace' }))
    await press(page.getByRole('menuitem', { name: 'Remove' }))
    await expect(dialog.getByText('Ada Lovelace')).toHaveCount(0)
    await expect(dialog).toBeVisible()
  })
})
