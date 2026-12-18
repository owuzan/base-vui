import { expect, section, test } from './fixtures'

test.describe('Listbox', () => {
  test('selects a song by pointer and reports the highlighted item', async ({
    demo,
    press,
    mobile,
  }) => {
    const page = await demo('listbox')
    const s = section(page, 'Single selection')
    const listbox = s.getByRole('listbox', { name: 'Songs' })
    await expect(listbox.getByRole('option', { name: 'Billie Jean' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await press(listbox.getByRole('option', { name: 'Heroes' }))
    await expect(listbox.getByRole('option', { name: 'Heroes' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(s.getByTestId('single-value')).toHaveText('Value: heroes')
    if (!mobile) await expect(s.getByTestId('highlighted')).toHaveText('Highlighted: heroes')

    const disabled = listbox.getByRole('option', { name: 'Disabled song' })
    await expect(disabled).toHaveAttribute('aria-disabled', 'true')
    await disabled.click({ force: true })
    await expect(s.getByTestId('single-value')).toHaveText('Value: heroes')
  })

  test('label focuses the selected item; arrows, typeahead and Enter select', async ({ demo }) => {
    const page = await demo('listbox')
    const s = section(page, 'Single selection')
    await s.getByText('Songs', { exact: true }).click()
    const listbox = s.getByRole('listbox', { name: 'Songs' })
    await expect(listbox.getByRole('option', { name: 'Billie Jean' })).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(listbox.getByRole('option', { name: 'Dancing Queen' })).toBeFocused()
    await expect(s.getByTestId('highlighted')).toHaveText('Highlighted: dancing-queen')
    await page.keyboard.press('End')
    await expect(listbox.getByRole('option', { name: 'Disabled song' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(s.getByTestId('single-value')).toHaveText('Value: billie-jean')
    await page.keyboard.type('su')
    await expect(listbox.getByRole('option', { name: 'Superstition' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(s.getByTestId('single-value')).toHaveText('Value: superstition')
  })

  test('multiple selection toggles items and selects ranges', async ({ demo, press, mobile }) => {
    const page = await demo('listbox')
    const s = section(page, 'Multiple selection')
    const listbox = s.getByRole('listbox', { name: 'Labels' })
    await expect(listbox).toHaveAttribute('aria-multiselectable', 'true')
    await press(listbox.getByRole('option', { name: 'Docs' }))
    await expect(s.getByTestId('multiple-value')).toHaveText('Selected: Bug, Performance, Docs')
    await press(listbox.getByRole('option', { name: 'Bug' }))
    await expect(s.getByTestId('multiple-value')).toHaveText('Selected: Performance, Docs')
    if (mobile) return

    await listbox.getByRole('option', { name: 'Design' }).click()
    await listbox.getByRole('option', { name: 'Question' }).click({ modifiers: ['Shift'] })
    await expect(s.getByTestId('multiple-value')).toHaveText(
      'Selected: Performance, Docs, Design, Question',
    )
    await page.keyboard.press('Shift+ArrowDown')
    await expect(listbox.getByRole('option', { name: 'Security' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await page.keyboard.press('ControlOrMeta+a')
    await expect(listbox.locator('[aria-selected="true"]')).toHaveCount(6)
  })

  test('opt-in selection replaces on press and follows keyboard focus', async ({
    demo,
    press,
    mobile,
  }) => {
    const page = await demo('listbox')
    const s = section(page, 'Opt-in multiple selection')
    const listbox = s.getByRole('listbox')
    await press(listbox.getByRole('option', { name: 'Heroes' }))
    await expect(s.getByTestId('opt-in-value')).toHaveText('Selected: heroes')
    if (mobile) return

    await page.keyboard.press('ArrowDown')
    await expect(s.getByTestId('opt-in-value')).toHaveText('Selected: superstition')
    await listbox.getByRole('option', { name: 'Respect' }).click({ modifiers: ['ControlOrMeta'] })
    await expect(s.getByTestId('opt-in-value')).toHaveText('Selected: superstition, respect')
  })

  test('grouped items are labelled by their group', async ({ demo, press }) => {
    const page = await demo('listbox')
    const s = section(page, 'Grouped')
    await expect(s.getByRole('group', { name: 'Design' })).toBeVisible()
    const option = s.getByRole('group', { name: 'Design' }).getByRole('option', {
      name: 'Casey Brown',
    })
    await press(option)
    await expect(option).toHaveAttribute('aria-selected', 'true')
    await expect(s.getByRole('option', { name: 'Sam Taylor' })).toHaveAttribute(
      'aria-selected',
      'false',
    )
  })

  test('horizontal listbox navigates with left and right arrows', async ({ demo }) => {
    const page = await demo('listbox')
    const listbox = section(page, 'Horizontal').getByRole('listbox', { name: 'Size' })
    await expect(listbox).toHaveAttribute('aria-orientation', 'horizontal')
    await listbox.focus()
    await expect(listbox.getByRole('option', { name: 'M', exact: true })).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(listbox.getByRole('option', { name: 'L', exact: true })).toBeFocused()
    await page.keyboard.press('Space')
    await expect(listbox.getByRole('option', { name: 'L', exact: true })).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })
})
