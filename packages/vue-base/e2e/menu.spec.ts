import { expect, section, settled, test } from './fixtures'

test.describe('Menu', () => {
  test('pointer: open, run an item, toggle checkbox and radio items', async ({ demo, press }) => {
    const page = await demo('menu')
    const s = section(page, 'Basic, checkbox')
    const trigger = s.locator('button', { hasText: 'Edit' })
    await press(trigger)
    const menu = page.getByRole('menu')
    await expect(menu).toBeVisible()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(s.getByText(/open: true/)).toBeVisible()
    await press(menu.getByRole('menuitem', { name: 'Copy' }))
    await expect(menu).toBeHidden()
    await expect(s.getByText(/last action: Copy/)).toBeVisible()

    await press(trigger)
    await press(menu.getByRole('menuitemcheckbox', { name: 'Show rulers' }))
    await expect(s.getByText(/rulers: true/)).toBeVisible()
    await expect(menu).toBeVisible()
    await expect(menu.getByRole('menuitemcheckbox', { name: 'Show rulers' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    await press(menu.getByRole('menuitemradio', { name: 'date' }))
    await expect(s.getByText(/sort: date/)).toBeVisible()
    await expect(menu.getByRole('menuitemradio', { name: 'date' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    await press(trigger)
    await expect(menu).toBeHidden()
  })

  test('keyboard: arrows skip disabled items, typeahead, Escape returns focus', async ({
    demo,
  }) => {
    const page = await demo('menu')
    const s = section(page, 'Basic, checkbox')
    const trigger = s.locator('button', { hasText: 'Edit' })
    await trigger.focus()
    await page.keyboard.press('ArrowDown')
    const menu = page.getByRole('menu')
    await expect(menu).toBeVisible()
    await expect(menu.getByRole('menuitem', { name: 'Cut' })).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    await expect(menu.getByRole('menuitemcheckbox', { name: 'Show grid' })).toBeFocused()
    await page.keyboard.press('ArrowUp')
    await expect(menu.getByRole('menuitem', { name: 'Copy' })).toBeFocused()
    await page.keyboard.press('Home')
    await page.keyboard.type('co')
    await expect(menu.getByRole('menuitem', { name: 'Copy' })).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(menu.getByRole('menuitemcheckbox', { name: 'Show grid' })).toBeFocused()
    await page.keyboard.press(' ')
    await expect(s.getByText(/grid: false/)).toBeVisible()
    await expect(menu).toBeVisible()
    await page.keyboard.press('End')
    await expect(menu.getByRole('menuitem', { name: 'Docs link' })).toBeFocused()
    await page.keyboard.press('Home')
    await expect(menu.getByRole('menuitem', { name: 'Cut' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('keyboard opens nested submenus and closes them one at a time', async ({ demo }) => {
    const page = await demo('menu')
    const s = section(page, 'Basic, checkbox')
    const trigger = s.locator('button', { hasText: 'Edit' })
    await trigger.focus()
    await page.keyboard.press('Enter')
    const menus = page.getByRole('menu')
    await expect(menus).toHaveCount(1)
    await menus.first().getByRole('menuitem', { name: /Share/ }).focus()
    await page.keyboard.press('ArrowRight')
    await expect(menus).toHaveCount(2)
    await expect(page.getByRole('menuitem', { name: 'Email' })).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await expect(menus).toHaveCount(3)
    await expect(page.getByRole('menuitem', { name: 'Mastodon' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(menus).toHaveCount(2)
    await expect(page.getByRole('menuitem', { name: /Social/ })).toBeFocused()
    await page.keyboard.press('ArrowLeft')
    await expect(menus).toHaveCount(1)
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await expect(menus).toHaveCount(0)
    await expect(s.getByText(/last action: Bluesky/)).toBeVisible()
    await expect(trigger).toBeFocused()
  })

  test('pointer opens submenus on hover and items in them run', async ({ demo, mobile }) => {
    test.skip(mobile, 'hover only')
    const page = await demo('menu')
    await section(page, 'Basic, checkbox').locator('button', { hasText: 'Edit' }).click()
    // The open menu locks page scroll. Locator actions may still scroll it in Firefox, which
    // moves the submenus out from under the pointer, so the pointer moves without scrolling.
    const pointTo = async (name: string | RegExp) => {
      const item = page.getByRole('menuitem', { name })
      await expect(item).toBeVisible()
      const box = (await item.boundingBox())!
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    }
    await pointTo(/Share/)
    await expect(page.getByRole('menuitem', { name: 'Email' })).toBeVisible()
    await pointTo(/Social/)
    await pointTo('Mastodon')
    await page.mouse.down()
    await page.mouse.up()
    await expect(page.getByRole('menu')).toHaveCount(0)
    await expect(page.getByText(/last action: Mastodon/)).toBeVisible()
  })

  test('submenus open on tap', async ({ demo, mobile }) => {
    test.skip(!mobile, 'touch only')
    const page = await demo('menu')
    await section(page, 'Basic, checkbox').locator('button', { hasText: 'Edit' }).tap()
    await page.getByRole('menuitem', { name: /Share/ }).tap()
    await expect(page.getByRole('menuitem', { name: 'Message' })).toBeVisible()
    await page.getByRole('menuitem', { name: 'Message' }).tap()
    await expect(page.getByRole('menu')).toHaveCount(0)
    await expect(page.getByText(/last action: Message/)).toBeVisible()
  })

  test('outside press closes the menu', async ({ demo, press, mobile }) => {
    const page = await demo('menu')
    await press(section(page, 'Basic, checkbox').locator('button', { hasText: 'Edit' }))
    await expect(page.getByRole('menu')).toBeVisible()
    if (mobile) await page.touchscreen.tap(380, 650)
    else await page.mouse.click(1000, 650)
    await expect(page.getByRole('menu')).toBeHidden()
  })

  test('open on hover menu opens and closes with the pointer', async ({ demo, mobile }) => {
    test.skip(mobile, 'hover only')
    const page = await demo('menu')
    const trigger = page.getByRole('button', { name: 'Hover me' })
    await trigger.hover()
    const menu = page.getByRole('menu')
    await expect(menu).toBeVisible()
    await settled(menu)
    await menu.getByRole('menuitem', { name: 'Settings' }).hover()
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
    await expect(menu.getByRole('menuitem', { name: 'Settings' })).toHaveAttribute(
      'data-highlighted',
      '',
    )
    await page.mouse.move(1000, 700)
    await expect(menu).toBeHidden()
  })

  test('hover trigger also opens on press for touch', async ({ demo, mobile }) => {
    test.skip(!mobile, 'touch only')
    const page = await demo('menu')
    await page.getByRole('button', { name: 'Hover me' }).tap()
    await expect(page.getByRole('menu')).toBeVisible()
    await page.getByRole('menuitem', { name: 'Profile' }).tap()
    await expect(page.getByRole('menu')).toBeHidden()
  })

  test('detached triggers swap the payload and report highlights', async ({ demo, press }) => {
    const page = await demo('menu')
    const s = section(page, 'Detached triggers')
    await press(s.getByRole('button', { name: 'File' }))
    const menu = page.getByRole('menu')
    await expect(menu.getByRole('menuitem')).toHaveText(['New', 'Open', 'Save'])
    await page.keyboard.press('ArrowDown')
    await expect(s.getByText('Highlighted: New (keyboard)')).toBeVisible()
    await press(s.getByRole('button', { name: 'Edit' }))
    await expect(menu.getByRole('menuitem')).toHaveCount(5)
    await expect(menu.getByRole('menuitem').first()).toHaveText('Undo')
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await press(s.getByRole('button', { name: 'Open imperatively' }))
    await expect(menu).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
  })

  test('filter input narrows items, shows empty state and runs the highlighted item', async ({
    demo,
    press,
  }) => {
    const page = await demo('menu')
    const s = section(page, 'Filtering')
    await press(s.getByRole('button', { name: 'Actions' }))
    const menu = page.getByRole('menu')
    const input = page.getByRole('searchbox', { name: 'Filter actions' })
    await expect(input).toBeFocused()
    await input.pressSequentially('dup')
    await expect(s.getByText('Query: "dup"')).toBeVisible()
    await expect(menu.getByRole('menuitem')).toHaveCount(1)
    await expect(menu.getByRole('menuitem', { name: 'Copy' })).toHaveAttribute(
      'data-highlighted',
      '',
    )
    await input.fill('zzz')
    await expect(page.getByText('No results.')).toBeVisible()
    await press(page.getByRole('button', { name: 'Clear' }))
    await expect(s.getByText('Query: ""')).toBeVisible()
    await input.pressSequentially('arch')
    await page.keyboard.press('Enter')
    await expect(menu).toBeHidden()
    await expect(s.getByText('Last action: Archive')).toBeVisible()
  })

  test('horizontal menu navigates with left and right arrows', async ({ demo }) => {
    const page = await demo('menu')
    const s = section(page, 'Horizontal orientation')
    await s.getByRole('button', { name: 'Align' }).focus()
    await page.keyboard.press('Enter')
    const menu = page.getByRole('menu')
    await expect(menu).toHaveAttribute('aria-orientation', 'horizontal')
    await page.keyboard.press('ArrowRight')
    await expect(menu.getByRole('menuitem', { name: 'Center' })).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(menu.getByRole('menuitem', { name: 'Right' })).toBeFocused()
    await page.keyboard.press('ArrowLeft')
    await expect(menu.getByRole('menuitem', { name: 'Center' })).toBeFocused()
  })
})
