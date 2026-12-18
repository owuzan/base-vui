import { center, expect, section, settled, test } from './fixtures'

test.describe('Select', () => {
  test('selects a font by pointer and returns focus to the trigger', async ({
    demo,
    press,
    mobile,
  }) => {
    const page = await demo('select')
    const s = section(page, 'Aligned with trigger')
    const trigger = s.getByRole('combobox', { name: 'Font' })
    await expect(trigger).toHaveText(/Serif/)
    await press(trigger)
    const listbox = page.getByRole('listbox')
    await expect(listbox).toBeVisible()
    await settled(page.locator('.popup'))
    await expect(listbox.getByRole('option', { name: 'Serif', exact: true })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await press(listbox.getByRole('option', { name: 'Monospace' }))
    await expect(listbox).toBeHidden()
    await expect(trigger).toHaveText(/Monospace/)
    await expect(s.getByText('Value: mono')).toBeVisible()
    if (!mobile) await expect(trigger).toBeFocused()

    await press(trigger)
    await settled(page.locator('.popup'))
    await press(page.getByRole('option', { name: 'Select font' }))
    await expect(s.getByText('Value: null')).toBeVisible()
  })

  test('keyboard opens, navigates, typeaheads, selects and cancels', async ({ demo }) => {
    const page = await demo('select')
    const s = section(page, 'Aligned with trigger')
    const trigger = s.getByRole('combobox', { name: 'Font' })
    await trigger.focus()
    await page.keyboard.press('ArrowDown')
    const listbox = page.getByRole('listbox')
    await expect(listbox).toBeVisible()
    const serif = listbox.getByRole('option', { name: 'Serif', exact: true })
    await expect(serif).toHaveAttribute('data-highlighted', '')
    await page.keyboard.press('ArrowDown')
    await expect(listbox.getByRole('option', { name: 'Monospace' })).toHaveAttribute(
      'data-highlighted',
      '',
    )
    await page.keyboard.type('cu')
    await expect(listbox.getByRole('option', { name: 'Cursive' })).toHaveAttribute(
      'data-highlighted',
      '',
    )
    await page.keyboard.press('Enter')
    await expect(listbox).toBeHidden()
    await expect(s.getByText('Value: cursive')).toBeVisible()
    await expect(trigger).toBeFocused()

    await page.keyboard.press('Enter')
    await expect(listbox).toBeVisible()
    await page.keyboard.press('Home')
    await page.keyboard.press('Escape')
    await expect(listbox).toBeHidden()
    await expect(s.getByText('Value: cursive')).toBeVisible()
    await expect(trigger).toBeFocused()
  })

  test('press, drag and release selects in one gesture', async ({ demo, mobile }) => {
    test.skip(mobile, 'mouse gesture')
    const page = await demo('select')
    const s = section(page, 'Aligned with trigger')
    const trigger = s.getByRole('combobox', { name: 'Font' })
    const start = await center(trigger)
    await page.mouse.move(start.x, start.y)
    await page.mouse.down()
    const option = page.getByRole('option', { name: 'Sans-serif' })
    await expect(option).toBeVisible()
    await settled(page.locator('.popup'))
    await page.waitForTimeout(450)
    const target = await center(option)
    await page.mouse.move(target.x, target.y, { steps: 5 })
    await page.mouse.up()
    await expect(page.getByRole('listbox')).toBeHidden()
    await expect(s.getByText('Value: sans')).toBeVisible()
  })

  test('long grouped list skips disabled items and scrolls to the end', async ({
    demo,
    press,
    mobile,
  }) => {
    const page = await demo('select')
    const s = section(page, 'Long list')
    const trigger = s.getByRole('combobox', { name: 'Country' })
    await expect(trigger).toHaveText(/Norway/)
    await press(trigger)
    const listbox = page.getByRole('listbox')
    await expect(listbox.getByRole('group', { name: 'A–J' })).toBeVisible()
    await expect(listbox.getByRole('option', { name: 'Egypt' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
    await expect(listbox.getByRole('option', { name: 'Norway' })).toBeInViewport()
    await listbox.getByRole('option', { name: 'Egypt' }).click({ force: true })
    await expect(listbox).toBeVisible()
    await press(listbox.getByRole('option', { name: 'Denmark' }))
    await expect(trigger).toHaveText(/Denmark/)

    if (!mobile) await page.mouse.move(5, 5)
    await trigger.focus()
    await page.keyboard.press('ArrowDown')
    await expect(listbox.getByRole('option', { name: 'Denmark' })).toHaveAttribute(
      'data-highlighted',
      '',
    )
    await page.keyboard.press('ArrowDown')
    await expect(listbox.getByRole('option', { name: 'Finland' })).toHaveAttribute(
      'data-highlighted',
      '',
    )
    await page.keyboard.press('End')
    const uruguay = listbox.getByRole('option', { name: 'Uruguay' })
    await expect(uruguay).toHaveAttribute('data-highlighted', '')
    await expect(uruguay).toBeInViewport()
    await page.keyboard.press('Enter')
    await expect(trigger).toHaveText(/Uruguay/)
  })

  test('filterable select narrows, highlights, clears and shows empty state', async ({
    demo,
    press,
    mobile,
  }) => {
    const page = await demo('select')
    const s = section(page, 'Filterable')
    await press(s.getByRole('combobox'))
    const input = page.getByRole('searchbox', { name: 'Filter countries' })
    if (mobile) await input.tap()
    await expect(input).toBeFocused()
    await input.pressSequentially('fra')
    const listbox = page.getByRole('listbox')
    await expect(listbox.getByRole('option')).toHaveCount(1)
    await expect(s.getByText(/Highlighted: France/)).toBeVisible()
    await expect(s.getByText(/Query: "fra" \(input-change\)/)).toBeVisible()
    await input.fill('zz')
    await expect(page.getByText('No countries found.')).toBeVisible()
    await press(page.locator('.search-clear'))
    await expect(input).toHaveValue('')
    await expect(listbox.getByRole('option')).toHaveCount(20)
    await input.pressSequentially('sw')
    await expect(listbox.getByRole('option')).toHaveCount(1)
    await page.keyboard.press('Enter')
    await expect(listbox).toBeHidden()
    await expect(s.getByText(/Value: Sweden/)).toBeVisible()
  })

  test('starts-with filter excludes substring matches', async ({ demo, press }) => {
    const page = await demo('select')
    const s = section(page, 'Filterable')
    await press(s.getByLabel(/Match the start only/))
    await press(s.getByRole('combobox'))
    const input = page.getByRole('searchbox', { name: 'Filter countries' })
    await input.fill('an')
    await expect(page.getByRole('listbox').getByRole('option')).toHaveCount(0)
    await input.fill('a')
    await expect(page.getByRole('listbox').getByRole('option')).toHaveCount(2)
  })

  test('multiple select keeps the popup open while toggling items', async ({
    demo,
    press,
    mobile,
  }) => {
    const page = await demo('select')
    const s = section(page, 'Anchored below the trigger')
    const trigger = s.getByRole('combobox', { name: 'Toppings' })
    await press(trigger)
    const listbox = page.getByRole('listbox')
    await expect(listbox).toHaveAttribute('aria-multiselectable', 'true')
    await expect(page.locator('.arrow')).toBeVisible()
    const triggerBox = (await trigger.boundingBox())!
    const popupBox = (await page.locator('.popup').boundingBox())!
    const below = popupBox.y > triggerBox.y + triggerBox.height
    const above = popupBox.y + popupBox.height < triggerBox.y
    expect(mobile ? below || above : below).toBe(true)
    await press(listbox.getByRole('option', { name: 'olives' }))
    await press(listbox.getByRole('option', { name: 'peppers' }))
    await expect(listbox).toBeVisible()
    await press(listbox.getByRole('option', { name: 'cheese' }))
    await expect(listbox.getByRole('option', { name: 'cheese' })).toHaveAttribute(
      'aria-selected',
      'false',
    )
    await page.keyboard.press('Escape')
    await expect(listbox).toBeHidden()
    await expect(trigger).toHaveText(/olives, peppers/)
  })

  test('required select in a form blocks submit until a value is chosen', async ({
    demo,
    press,
  }) => {
    const page = await demo('select')
    const s = section(page, 'Form and Field')
    await press(s.getByRole('button', { name: 'Submit' }))
    await expect(s.getByText('Please choose a font.')).toBeVisible()
    const trigger = s.getByRole('combobox')
    await expect(trigger).toHaveAttribute('aria-invalid', 'true')
    await press(trigger)
    await press(page.getByRole('option', { name: 'Sans-serif' }))
    await expect(s.getByText('Please choose a font.')).toBeHidden()
    await press(s.getByRole('button', { name: 'Submit' }))
    await expect(s.getByText('Submitted: {"font":"sans"}')).toBeVisible()
  })

  test('inside a dialog Escape closes the select first, then the dialog', async ({
    demo,
    press,
    mobile,
  }) => {
    const page = await demo('select')
    const opener = section(page, 'Inside a dialog').getByRole('button', { name: 'Open dialog' })
    await press(opener)
    const dialog = page.getByRole('dialog', { name: 'Preferences' })
    await expect(dialog).toBeVisible()
    const trigger = dialog.getByRole('combobox', { name: 'Font' })
    await press(trigger)
    const listbox = page.getByRole('listbox')
    await expect(listbox).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(listbox).toBeHidden()
    await expect(dialog).toBeVisible()

    await press(trigger)
    await settled(page.locator('.popup'))
    await press(page.getByRole('option', { name: 'Cursive' }))
    await expect(listbox).toBeHidden()
    await expect(dialog).toBeVisible()
    await expect(trigger).toHaveText(/Cursive/)

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    if (!mobile) await expect(opener).toBeFocused()
  })
})
