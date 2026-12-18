import { expect, section, test } from './fixtures'

test.describe('Autocomplete', () => {
  test('typing filters tags, arrows highlight and Enter fills the input', async ({ demo }) => {
    const page = await demo('autocomplete')
    const s = section(page, 'Search tags')
    const input = s.getByRole('combobox', { name: 'Tag' })
    await input.click()
    await input.pressSequentially('comp')
    const listbox = page.getByRole('listbox')
    await expect(listbox).toBeVisible()
    await expect(listbox.getByRole('option')).toHaveCount(4)
    await page.keyboard.press('ArrowDown')
    await expect(listbox.getByRole('option').first()).toHaveAttribute('data-highlighted', '')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await expect(input).toHaveValue('component: combobox')
    await expect(listbox).toBeHidden()
    await expect(s.getByText('Value: component: combobox')).toBeVisible()
  })

  test('shows the empty state and clears with the clear button', async ({ demo, press }) => {
    const page = await demo('autocomplete')
    const s = section(page, 'Search tags')
    const input = s.getByRole('combobox', { name: 'Tag' })
    await press(input)
    await input.fill('zzz')
    await expect(page.getByText('No tags found.')).toBeVisible()
    await press(s.getByRole('button', { name: 'Clear' }))
    await expect(input).toHaveValue('')
    await expect(s.getByText('Value: empty')).toBeVisible()
  })

  test('pointer selection picks an option and Escape closes the list', async ({ demo, press }) => {
    const page = await demo('autocomplete')
    const s = section(page, 'Search tags')
    const input = s.getByRole('combobox', { name: 'Tag' })
    await press(input)
    await input.fill('f')
    const listbox = page.getByRole('listbox')
    await press(listbox.getByRole('option', { name: 'fix' }))
    await expect(input).toHaveValue('fix')
    await input.fill('do')
    await expect(listbox).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(listbox).toBeHidden()
  })

  test('inline and both modes complete the input text while navigating', async ({
    demo,
    press,
  }) => {
    const page = await demo('autocomplete')
    const s = section(page, 'Search tags')
    await press(s.getByLabel('both'))
    const input = s.getByRole('combobox', { name: 'Tag' })
    await press(input)
    await input.pressSequentially('d')
    await page.keyboard.press('ArrowDown')
    await expect(input).toHaveValue('docs')
    await page.keyboard.press('Escape')

    await press(s.getByLabel('none'))
    await input.fill('')
    await input.pressSequentially('z')
    await expect(page.getByRole('listbox').getByRole('option')).toHaveCount(6)
  })

  test('auto highlight selects the first match on Enter', async ({ demo, press }) => {
    const page = await demo('autocomplete')
    const input = page.getByRole('combobox', { name: 'Quick search' })
    await press(input)
    await input.pressSequentially('bu')
    await expect(page.getByRole('option', { name: 'bug' })).toHaveAttribute('data-highlighted', '')
    await page.keyboard.press('Enter')
    await expect(input).toHaveValue('bug')
  })

  test('grid layout navigates rows and columns', async ({ demo, press }) => {
    const page = await demo('autocomplete')
    const input = page.getByRole('combobox', { name: 'Color' })
    await press(input)
    await page.keyboard.press('ArrowDown')
    const grid = page.getByRole('grid')
    await expect(grid).toBeVisible()
    await expect(grid.getByText('red')).toHaveAttribute('data-highlighted', '')
    await page.keyboard.press('ArrowRight')
    await expect(grid.getByText('orange')).toHaveAttribute('data-highlighted', '')
    await page.keyboard.press('ArrowDown')
    await expect(grid.getByText('teal')).toHaveAttribute('data-highlighted', '')
    await page.keyboard.press('Enter')
    await expect(input).toHaveValue('teal')
  })
})
