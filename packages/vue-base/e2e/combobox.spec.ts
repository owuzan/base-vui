import { expect, section, test } from './fixtures'

test.describe('Combobox', () => {
  test('typing filters, Enter selects and the clear button resets', async ({ demo, press }) => {
    const page = await demo('combobox')
    const s = section(page, 'Single')
    const input = s.getByRole('combobox', { name: 'Fruit' })
    await press(input)
    await input.pressSequentially('an')
    const listbox = page.getByRole('listbox')
    await expect(listbox.getByRole('option')).toHaveText([/Banana/, /Mango/, /Orange/])
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    await expect(listbox.getByRole('option', { name: 'Mango' })).toHaveAttribute(
      'data-highlighted',
      '',
    )
    await page.keyboard.press('Enter')
    await expect(listbox).toBeHidden()
    await expect(input).toHaveValue('Mango')
    await expect(s.getByText('Value: Mango')).toBeVisible()

    await input.fill('zzz')
    await expect(page.getByText('No fruits found.')).toBeVisible()
    await page.keyboard.press('Escape')
    await press(s.getByRole('button', { name: 'Clear' }))
    await expect(input).toHaveValue('')
    await expect(s.getByText('Value: none')).toBeVisible()
  })

  test('trigger toggles the list, pointer selects and disabled items are inert', async ({
    demo,
    press,
  }) => {
    const page = await demo('combobox')
    const s = section(page, 'Single')
    const trigger = s.getByRole('button', { name: 'Open' })
    await press(trigger)
    const listbox = page.getByRole('listbox')
    await expect(listbox.getByRole('option')).toHaveCount(8)
    const lemon = listbox.getByRole('option', { name: 'Lemon' })
    await expect(lemon).toHaveAttribute('aria-disabled', 'true')
    await lemon.click({ force: true })
    await expect(listbox).toBeVisible()
    await press(listbox.getByRole('option', { name: 'Cherry' }))
    await expect(listbox).toBeHidden()
    await expect(s.getByText('Value: Cherry')).toBeVisible()
    await press(trigger)
    await expect(listbox.getByRole('option', { name: 'Cherry' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await press(trigger)
    await expect(listbox).toBeHidden()
  })

  test('multiple chips add, remove by button and by Backspace', async ({ demo, press }) => {
    const page = await demo('combobox')
    const s = section(page, 'Multiple with chips')
    const input = s.getByRole('combobox', { name: 'Fruits' })
    await press(input)
    await input.pressSequentially('gr')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await expect(s.getByText('Value: Apple, Grape')).toBeVisible()
    await expect(input).toHaveValue('')
    await expect(page.getByRole('listbox')).toBeHidden()
    await page.keyboard.press('ArrowDown')
    await press(page.getByRole('option', { name: 'Peach' }))
    await expect(page.getByRole('listbox')).toBeVisible()
    await expect(s.getByText('Value: Apple, Grape, Peach')).toBeVisible()
    await page.keyboard.press('Escape')
    await press(s.getByRole('button', { name: 'Remove Apple' }))
    await expect(s.getByText('Value: Grape, Peach')).toBeVisible()
    await input.focus()
    await page.keyboard.press('Backspace')
    await expect(s.getByText('Value: Grape')).toBeVisible()
  })

  test('grouped items filter within groups and auto-highlight the first match', async ({
    demo,
    press,
  }) => {
    const page = await demo('combobox')
    const s = section(page, 'Grouped')
    const input = s.getByRole('combobox', { name: 'Produce' })
    await press(input)
    const listbox = page.getByRole('listbox')
    await expect(listbox.getByRole('group')).toHaveCount(2)
    await input.pressSequentially('ea')
    await expect(listbox.getByRole('group')).toHaveCount(1)
    await expect(listbox.getByRole('group', { name: 'Vegetables' })).toBeVisible()
    await expect(listbox.getByRole('option', { name: 'Pea' })).toHaveAttribute(
      'data-highlighted',
      '',
    )
    await page.keyboard.press('Enter')
    await expect(input).toHaveValue('Pea')
    await input.fill('xyz')
    await expect(page.getByText('Nothing found.')).toBeVisible()
  })

  test('object items show labels while the value is the id', async ({ demo, press }) => {
    const page = await demo('combobox')
    const s = section(page, 'Value selection with IDs')
    const input = s.getByRole('combobox', { name: 'User' })
    await expect(input).toHaveValue('Grace Hopper')
    await press(input)
    await input.fill('lin')
    await press(page.getByRole('option', { name: 'Linus Torvalds' }))
    await expect(input).toHaveValue('Linus Torvalds')
    await expect(s.getByText('Selected id: u3')).toBeVisible()
  })

  test('grid mode moves across rows and cells', async ({ demo, press }) => {
    const page = await demo('combobox')
    const s = section(page, 'Grid')
    const input = s.getByRole('combobox', { name: 'Symbol' })
    await press(input)
    await page.keyboard.press('ArrowDown')
    const cell = (name: string) => page.getByRole('gridcell', { name, exact: true })
    await expect(cell('α')).toHaveAttribute('data-highlighted', '')
    await page.keyboard.press('ArrowRight')
    await expect(cell('β')).toHaveAttribute('data-highlighted', '')
    await page.keyboard.press('ArrowDown')
    await expect(cell('ζ')).toHaveAttribute('data-highlighted', '')
    await page.keyboard.press('Enter')
    await expect(input).toHaveValue('ζ')
  })

  test('virtualized list reveals far rows with the keyboard and filters 5,000 items', async ({
    demo,
    press,
  }) => {
    const page = await demo('combobox')
    const s = section(page, 'Virtualized')
    const input = s.getByRole('combobox', { name: 'Item' })
    await press(input)
    await page.keyboard.press('End')
    await page.keyboard.press('ArrowUp')
    await expect(page.getByRole('option', { name: 'Item 5000' })).toBeVisible()
    await input.fill('4321')
    await expect(page.getByRole('option')).toHaveCount(1)
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await expect(input).toHaveValue('Item 4321')
  })

  test('preventUnmountOnClose keeps the popup mounted until unmount()', async ({ demo, press }) => {
    const page = await demo('combobox')
    const s = section(page, 'Imperative actions')
    const input = s.getByRole('combobox', { name: 'Held fruit' })
    await press(input)
    await page.keyboard.press('ArrowDown')
    const popup = page.locator('.popup').filter({ hasText: 'Peach' })
    await expect(popup).toBeVisible()
    await press(s.getByRole('button', { name: 'close()' }))
    await expect(popup).toHaveAttribute('data-closed', '')
    await expect(popup).toBeAttached()
    await press(s.getByRole('button', { name: 'unmount()' }))
    await expect(popup).toHaveCount(0)
  })

  test('input inside the popup filters and selects from a trigger', async ({
    demo,
    press,
    mobile,
  }) => {
    const page = await demo('combobox')
    const s = section(page, 'Input inside popup')
    const trigger = s.getByRole('combobox', { name: 'Fruit' })
    await press(trigger)
    const search = page.getByRole('combobox', { name: 'Search fruits' })
    if (mobile) await search.tap()
    await expect(search).toBeFocused()
    await search.pressSequentially('pe')
    await expect(page.getByRole('option')).toHaveText([/Grape/, /Peach/])
    await press(page.getByRole('option', { name: 'Peach' }))
    await expect(page.getByRole('listbox')).toBeHidden()
    await expect(trigger).toHaveText(/Peach/)
  })
})
