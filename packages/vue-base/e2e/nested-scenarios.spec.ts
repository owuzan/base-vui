import { expect, section, test, type Page } from './fixtures'

const log = (page: Page) => page.locator('.ns-log')
const dialogNamed = (page: Page, name: string) =>
  page.locator('[role="dialog"]').filter({ has: page.locator('.ns-title', { hasText: name }) })

async function pressOutside(page: Page, mobile: boolean) {
  if (mobile) await page.touchscreen.tap(8, 560)
  else await page.mouse.click(8, 120)
}

test.describe('Nested scenarios', () => {
  test('Dialog > Select: picking keeps the dialog open, Escape closes select then dialog', async ({
    demo,
    press,
  }) => {
    const page = await demo('nested-scenarios')
    const trigger = section(page, 'Dialog > Select').locator('button', { hasText: 'Open dialog' })
    await press(trigger)
    const dialog = dialogNamed(page, 'Dialog with a select')
    await expect(dialog).toBeVisible()

    const select = dialog.getByRole('combobox', { name: 'Fruit' })
    await press(select)
    const listbox = page.getByRole('listbox')
    await expect(listbox).toBeVisible()
    await press(listbox.getByRole('option', { name: 'Banana' }))
    await expect(listbox).toBeHidden()
    await expect(dialog).toBeVisible()
    await expect(select).toHaveText(/Banana/)
    await expect(log(page)).toContainText('Fruit: selected Banana')

    await press(select)
    await expect(listbox).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(listbox).toBeHidden()
    await expect(dialog).toBeVisible()
    await expect(select).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('Dialog > Select: keyboard selection inside the dialog', async ({ demo, press }) => {
    const page = await demo('nested-scenarios')
    await press(section(page, 'Dialog > Select').locator('button', { hasText: 'Open dialog' }))
    const dialog = dialogNamed(page, 'Dialog with a select')
    const select = dialog.getByRole('combobox', { name: 'Fruit' })
    await select.focus()
    await page.keyboard.press('ArrowDown')
    const listbox = page.getByRole('listbox')
    await expect(listbox).toBeVisible()
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await expect(listbox).toBeHidden()
    await expect(log(page)).toContainText(/Fruit: selected (Banana|Cherry)/)
    await expect(dialog).toBeVisible()
  })

  test('Dialog > Dialog > Select: Escape closes one level at a time and focus returns', async ({
    demo,
    press,
    mobile,
  }) => {
    const page = await demo('nested-scenarios')
    const outerTrigger = section(page, 'Dialog > Dialog > Select').locator('button', {
      hasText: 'Open outer dialog',
    })
    await press(outerTrigger)
    const outer = dialogNamed(page, 'Outer dialog')
    await expect(outer).toBeVisible()
    const innerTrigger = outer.locator('button', { hasText: 'Open inner dialog' })
    await press(innerTrigger)
    const inner = dialogNamed(page, 'Inner dialog')
    await expect(inner).toBeVisible()
    await expect(outer).toHaveAttribute('data-nested-dialog-open', '')

    const select = inner.getByRole('combobox', { name: 'Inner fruit' })
    await press(select)
    await press(page.getByRole('option', { name: 'Mango' }))
    await expect(log(page)).toContainText('Inner fruit: selected Mango')
    await expect(inner).toBeVisible()

    await press(select)
    await expect(page.getByRole('listbox')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('listbox')).toBeHidden()
    await expect(inner).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(inner).toBeHidden()
    await expect(outer).toBeVisible()
    if (mobile) {
      await expect
        .poll(() => outer.evaluate((el) => el.contains(document.activeElement)))
        .toBe(true)
    } else {
      await expect(innerTrigger).toBeFocused()
    }
    await page.keyboard.press('Escape')
    await expect(outer).toBeHidden()
    await expect(outerTrigger).toBeFocused()
  })

  test('Dialog > Dialog: outside presses close one level at a time', async ({
    demo,
    press,
    mobile,
  }) => {
    const page = await demo('nested-scenarios')
    await press(
      section(page, 'Dialog > Dialog > Select').locator('button', { hasText: 'Open outer dialog' }),
    )
    const outer = dialogNamed(page, 'Outer dialog')
    await press(outer.locator('button', { hasText: 'Open inner dialog' }))
    const inner = dialogNamed(page, 'Inner dialog')
    await expect(inner).toBeVisible()

    await press(inner.getByRole('combobox', { name: 'Inner fruit' }))
    await expect(page.getByRole('listbox')).toBeVisible()
    await pressOutside(page, mobile)
    await expect(page.getByRole('listbox')).toBeHidden()
    await expect(inner).toBeVisible()

    await pressOutside(page, mobile)
    await expect(inner).toBeHidden()
    await expect(outer).toBeVisible()
    await pressOutside(page, mobile)
    await expect(outer).toBeHidden()
  })

  test('toasts stay interactive while nested dialogs are open, even when clicked fast', async ({
    demo,
    press,
  }) => {
    const page = await demo('nested-scenarios')
    await press(
      section(page, 'Dialog > Dialog > Select').locator('button', { hasText: 'Open outer dialog' }),
    )
    const outer = dialogNamed(page, 'Outer dialog')
    await press(outer.locator('button', { hasText: 'Show toast' }))
    await press(outer.locator('button', { hasText: 'Open inner dialog' }))
    const inner = dialogNamed(page, 'Inner dialog')
    await expect(inner).toBeVisible()
    const showToast = inner.locator('button', { hasText: 'Show toast' })
    await press(showToast)
    await press(showToast)

    const toasts = page.locator('.ns-toast')
    await expect(toasts).toHaveCount(3)
    await expect(page.getByText('Triggered from the inner dialog')).toHaveCount(2)

    for (const n of [1, 2, 3]) {
      await press(toasts.filter({ hasText: `Toast ${n}` }).getByRole('button', { name: 'Undo' }))
    }
    await expect(log(page)).toContainText('Undo pressed on toast 1')
    await expect(log(page)).toContainText('Undo pressed on toast 2')
    await expect(log(page)).toContainText('Undo pressed on toast 3')
    await expect(inner).toBeVisible()
    await expect(outer).toBeVisible()

    const closeButtons = page.locator(
      '.ns-toast:not([data-ending-style]) button[aria-label="Close"]',
    )
    await expect(closeButtons).toHaveCount(3)
    for (let i = 0; i < 3; i++) await press(closeButtons.first())
    await expect(toasts).toHaveCount(0)
    await expect(inner).toBeVisible()
    await expect(outer).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(inner).toBeHidden()
    await expect(outer).toBeVisible()
  })

  test('rapid toast creation and closing while a dialog with a select is open', async ({
    demo,
    press,
  }) => {
    const page = await demo('nested-scenarios')
    await press(section(page, 'Dialog > Select').locator('button', { hasText: 'Open dialog' }))
    const dialog = dialogNamed(page, 'Dialog with a select')
    const showToast = dialog.locator('button', { hasText: 'Show toast' })
    for (let i = 0; i < 4; i++) await press(showToast)
    const toasts = page.locator('.ns-toast')
    await expect(toasts).toHaveCount(4)
    await press(dialog.getByRole('combobox', { name: 'Fruit' }))
    await expect(page.getByRole('listbox')).toBeVisible()
    await press(toasts.first().getByRole('button', { name: 'Undo' }))
    await expect(log(page)).toContainText(/Undo pressed on toast \d/)
    await expect(dialog).toBeVisible()
    const closeButtons = page.locator(
      '.ns-toast:not([data-ending-style]) button[aria-label="Close"]',
    )
    for (let i = 0; i < 4; i++) await press(closeButtons.first())
    await expect(toasts).toHaveCount(0)
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('listbox')).toBeHidden()
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })

  test('Menu > submenu inside a dialog: Escape closes the topmost layer only', async ({
    demo,
    press,
  }) => {
    const page = await demo('nested-scenarios')
    await press(
      section(page, 'Menu, Popover').locator('button', { hasText: 'Open dialog with layers' }),
    )
    const dialog = dialogNamed(page, 'Layers')
    await expect(dialog).toBeVisible()
    await press(dialog.locator('button', { hasText: /^Menu$/ }))
    await expect(page.getByRole('menu')).toBeVisible()
    await press(page.getByRole('menuitem', { name: /Share/ }))
    await expect(page.getByRole('menuitem', { name: 'Email' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('menuitem', { name: 'Email' })).toBeHidden()
    await expect(page.getByRole('menuitem', { name: 'Copy', exact: true })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('menu')).toHaveCount(0)
    await expect(dialog).toBeVisible()

    await press(dialog.locator('button', { hasText: /^Menu$/ }))
    await press(page.getByRole('menuitem', { name: /Share/ }))
    await press(page.getByRole('menuitem', { name: 'Copy link' }))
    await expect(page.getByRole('menu')).toHaveCount(0)
    await expect(log(page)).toContainText('Menu: Link')
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })

  test('Popover > Menu inside a dialog and a combobox selection', async ({ demo, press }) => {
    const page = await demo('nested-scenarios')
    await press(
      section(page, 'Menu, Popover').locator('button', { hasText: 'Open dialog with layers' }),
    )
    const dialog = dialogNamed(page, 'Layers')
    await press(dialog.locator('button', { hasText: 'Popover' }))
    const popover = page.locator('.ns-padded')
    await expect(popover).toBeVisible()
    await press(popover.locator('button', { hasText: 'Menu in popover' }))
    await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeHidden()
    await expect(popover).toBeVisible()
    await press(popover.locator('button', { hasText: 'Menu in popover' }))
    await press(page.getByRole('menuitem', { name: 'Rename' }))
    await expect(log(page)).toContainText('Popover menu: Rename')
    await page.keyboard.press('Escape')
    await expect(popover).toBeHidden()
    await expect(dialog).toBeVisible()

    const city = dialog.getByRole('combobox', { name: 'City' })
    await press(city)
    await city.pressSequentially('ist')
    await expect(page.getByRole('option')).toHaveCount(1)
    await press(page.getByRole('option', { name: 'Istanbul' }))
    await expect(city).toHaveValue('Istanbul')
    await expect(log(page)).toContainText('Combobox: Istanbul')
    await city.fill('')
    await city.pressSequentially('zz')
    await expect(page.getByText('No cities')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByText('No cities')).toBeHidden()
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })

  test('toast from the layers dialog does not dismiss open layers when clicked', async ({
    demo,
    press,
  }) => {
    const page = await demo('nested-scenarios')
    await press(
      section(page, 'Menu, Popover').locator('button', { hasText: 'Open dialog with layers' }),
    )
    const dialog = dialogNamed(page, 'Layers')
    await press(dialog.locator('button', { hasText: 'Show toast' }))
    await press(dialog.locator('button', { hasText: 'Popover' }))
    const popover = page.locator('.ns-padded')
    await expect(popover).toBeVisible()
    await press(page.locator('.ns-toast').getByRole('button', { name: 'Undo' }))
    await expect(log(page)).toContainText('Undo pressed on toast 1')
    await expect(popover).toBeVisible()
    await expect(dialog).toBeVisible()
  })
})
