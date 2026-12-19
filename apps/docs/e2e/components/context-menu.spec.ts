import { expect, test } from '../fixtures'

const PATH = '/components/context-menu'

test.describe('Context Menu page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get(PATH)).text()
    expect(html).toContain('<h1 class="doc-title">Context Menu</h1>')
    expect(html).toContain('Right click here')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).not.toContain('role="menu"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test.describe('pointer', () => {
    test.skip(({ hasTouch }) => hasTouch, 'right click only')

    test('right click opens the menu at the pointer and an item closes it', async ({ visit }) => {
      const page = await visit(PATH)
      const area = page.getByText('Right click here').first()
      const box = (await area.boundingBox())!
      await page.mouse.click(box.x + 10, box.y + 5, { button: 'right' })
      const menu = page.getByRole('menu')
      await expect(menu).toBeVisible()
      const popup = (await menu.boundingBox())!
      expect(Math.abs(popup.x - (box.x + 10))).toBeLessThan(8)
      expect(Math.abs(popup.y - (box.y + 5))).toBeLessThan(8)
      await expect(page.getByRole('menuitem', { name: 'Play next' })).toBeVisible()
      await page.getByRole('menuitem', { name: 'Favorite' }).click()
      await expect(menu).toHaveCount(0)
    })

    test('checkbox and radio items update their models and keep the menu open', async ({
      visit,
    }) => {
      const page = await visit(PATH)
      await page.getByText('Right click the canvas').first().click({ button: 'right' })
      await page.getByRole('menuitemcheckbox', { name: 'Show grid' }).click()
      await page.getByRole('menuitemcheckbox', { name: 'Snap to grid' }).click()
      await page.getByRole('menuitemradio', { name: '200%' }).click()
      await expect(page.getByRole('menu')).toBeVisible()
      await expect(page.getByTestId('grid')).toHaveText('off')
      await expect(page.getByTestId('snap')).toHaveText('on')
      await expect(page.getByTestId('zoom')).toHaveText('200%')
      await page.keyboard.press('Escape')
      await expect(page.getByRole('menu')).toHaveCount(0)
    })

    test('the submenu list scrolls to the highlighted playlist', async ({ visit }) => {
      const page = await visit(PATH)
      await page.getByText('Midnight City').first().click({ button: 'right' })
      await expect(page.getByRole('menu')).toBeVisible()
      await page.keyboard.press('ArrowDown')
      await page.keyboard.press('ArrowDown')
      await expect(page.getByRole('menuitem', { name: 'Add to playlist' })).toBeFocused()
      await page.keyboard.press('ArrowRight')
      await expect(page.getByRole('menuitem', { name: 'Get Up!' })).toBeFocused()
      for (let i = 0; i < 11; i++) await page.keyboard.press('ArrowDown')
      const last = page.getByRole('menuitem', { name: 'Summer 2026' })
      await expect(last).toBeFocused()
      await expect(last).toBeInViewport({ ratio: 1 })
      await page.keyboard.press('Enter')
      await expect(page.getByTestId('playlist')).toHaveText('Summer 2026')
      await expect(page.getByRole('menu')).toHaveCount(0)
    })

    test('controlled state reports reasons and disabled leaves the browser menu', async ({
      visit,
    }) => {
      const page = await visit(PATH)
      const area = page.getByText('Turn the custom menu off').first()
      await area.click({ button: 'right' })
      await expect(page.getByRole('menu')).toBeVisible()
      await expect(page.getByTestId('open')).toHaveText('true')
      await expect(page.getByTestId('reason')).toHaveText('trigger-press')
      await expect(page.getByRole('menuitem', { name: 'Paste' })).toHaveAttribute(
        'aria-disabled',
        'true',
      )
      await page.keyboard.press('Escape')
      await expect(page.getByTestId('open')).toHaveText('false')
      await expect(page.getByTestId('reason')).toHaveText('escape-key')
      await page.getByRole('switch', { name: 'Custom menu' }).click()
      await area.click({ button: 'right' })
      await expect(page.getByRole('menu')).toHaveCount(0)
      await expect(page.getByTestId('open')).toHaveText('false')
    })

    test('row menus run actions and open a dialog that outlives the menu', async ({ visit }) => {
      const page = await visit(PATH)
      await page.getByText('roadmap.md').first().click({ button: 'right' })
      await page.getByRole('menuitem', { name: 'Rename' }).click()
      await expect(page.getByTestId('file-action')).toHaveText('Rename roadmap.md')

      await page.getByText('hero-banner.png').first().click({ button: 'right' })
      await page.getByRole('menuitem', { name: 'Delete…' }).click()
      const dialog = page.getByRole('dialog', { name: 'Delete hero-banner.png?' })
      await expect(dialog).toBeVisible()
      await expect(page.getByRole('menu')).toHaveCount(0)
      await dialog.getByRole('button', { name: 'Delete', exact: true }).click()
      await expect(dialog).toBeHidden()
      await expect(page.getByRole('button', { name: 'Actions for hero-banner.png' })).toHaveCount(0)
      await expect(page.getByTestId('file-action')).toHaveText('Deleted hero-banner.png')
    })

    test('context menus inside a dialog: escape order, submenu radio and toast', async ({
      visit,
    }) => {
      const page = await visit(PATH)
      await page.getByRole('button', { name: 'Open sprint' }).click()
      const dialog = page.getByRole('dialog', { name: 'Sprint 24' })
      const task = dialog.getByRole('listitem').filter({ hasText: 'Fix flaky upload test' })
      await task.click({ button: 'right' })
      await page.getByRole('menuitem', { name: 'Move to' }).click()
      await page.getByRole('menuitemradio', { name: 'Done' }).click()
      await expect(task).toContainText('Done')

      await page.keyboard.press('Escape')
      await expect(page.getByRole('menuitemradio')).toHaveCount(0)
      await expect(page.getByRole('menuitem', { name: 'Move to' })).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(page.getByRole('menu')).toHaveCount(0)
      await expect(dialog).toBeVisible()

      await dialog.getByText('Rotate API keys').click({ button: 'right' })
      await page.getByRole('menuitem', { name: 'Copy link' }).click()
      const toast = page.getByText('Anyone in the team can open ENG-142.')
      await expect(toast).toBeVisible()
      await expect(dialog).toBeVisible()
      await toast.hover()
      await page.getByRole('button', { name: 'Dismiss notification' }).click()
      await expect(toast).toBeHidden()

      await dialog.getByText('Ship dark mode').click({ button: 'right' })
      await page.getByRole('menuitem', { name: 'Delete' }).click()
      await expect(dialog.getByText('Ship dark mode')).toHaveCount(0)
      await expect(dialog).toBeVisible()
    })
  })

  test('the visible fallback button reaches the same actions', async ({ visit, press }) => {
    const page = await visit(PATH)
    await press(page.getByRole('button', { name: 'Actions for q3-report.pdf' }))
    await press(page.getByRole('menuitem', { name: 'Duplicate' }))
    await expect(page.getByTestId('file-action')).toHaveText('Duplicate q3-report.pdf')
  })
})
