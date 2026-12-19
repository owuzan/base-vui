import { expect, test } from '../fixtures'

test.describe('Combobox page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/combobox')).text()
    expect(html).toContain('<h1 class="doc-title">Combobox</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).not.toContain('role="listbox"')
    expect(html).toContain('Choose a fruit')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('typing filters the list and picking fills the input', async ({ visit }) => {
    const page = await visit('/components/combobox')
    const input = page.getByRole('combobox', { name: 'Choose a fruit' })
    await input.fill('ber')
    const listbox = page.getByRole('listbox')
    await expect(listbox.getByRole('option')).toHaveText(['Blueberry', 'Raspberry', 'Strawberry'])
    await page.getByRole('option', { name: 'Raspberry' }).click()
    await expect(input).toHaveValue('Raspberry')
    await expect(listbox).toBeHidden()

    await input.fill('xyz')
    await expect(page.getByRole('status').filter({ hasText: 'No fruits found.' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(listbox).toBeHidden()
  })

  test('keyboard navigation selects ids and multiple values', async ({ visit }) => {
    const page = await visit('/components/combobox')
    await expect(page.getByTestId('assignee')).toHaveText('u_2210')
    const assignee = page.getByRole('combobox', { name: 'Assignee' })
    await expect(assignee).toHaveValue('Grace Hopper')
    await assignee.fill('rad')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('assignee')).toHaveText('u_5530')
    await expect(assignee).toHaveValue('Radia Perlman')

    const languages = page.getByRole('combobox', { name: 'Languages' })
    await languages.fill('go')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('languages')).toHaveText('TypeScript, Rust, Go')
    await expect(languages).toHaveValue('')
    await expect(page.getByRole('listbox')).toBeHidden()
    await page.keyboard.press('Backspace')
    await expect(page.getByTestId('languages')).toHaveText('TypeScript, Rust')
    await page.getByRole('button', { name: 'Remove TypeScript' }).click()
    await expect(page.getByTestId('languages')).toHaveText('Rust')
  })

  test('groups hide when nothing in them matches', async ({ visit }) => {
    const page = await visit('/components/combobox')
    await page.getByRole('combobox', { name: 'Time zone' }).fill('to')
    const listbox = page.getByRole('listbox')
    await expect(listbox.getByRole('group')).toHaveCount(2)
    await expect(listbox.getByRole('option')).toHaveText(['Toronto', 'Tokyo'])
    await expect(page.getByRole('option', { name: 'Toronto' })).toHaveAttribute(
      'data-highlighted',
      '',
    )
  })

  test('the input inside the popup filters and the trigger shows the value', async ({
    visit,
    press,
  }) => {
    const page = await visit('/components/combobox')
    const trigger = page.getByRole('combobox', { name: 'Country' })
    await expect(trigger).toHaveText('Select a country')
    await press(trigger)
    const search = page.getByRole('combobox', { name: 'Search countries' })
    await expect(search).toBeFocused()
    await search.fill('tür')
    await press(page.getByRole('option', { name: 'Türkiye' }))
    await expect(page.getByTestId('country')).toHaveText('tr')
    await expect(trigger).toHaveText('Türkiye')
  })

  test('async search shows its status, then the results', async ({ visit }) => {
    const page = await visit('/components/combobox')
    const input = page.getByRole('combobox', { name: 'Package' })
    await input.fill('vue')
    await expect(page.getByRole('status').filter({ hasText: 'Searching…' })).toBeVisible()
    await page.getByRole('option', { name: /^vue-router/ }).click()
    await expect(page.getByTestId('package')).toHaveText('vue-router')
    await expect(input).toHaveValue('vue-router')

    await input.fill('qqq')
    await expect(page.getByText('No packages match “qqq”.')).toBeVisible()
  })

  test('the field validates on submit', async ({ visit }) => {
    const page = await visit('/components/combobox')
    const form = page.locator('form', { has: page.getByRole('button', { name: 'Deploy' }) })
    await form.getByRole('button', { name: 'Deploy' }).click()
    const error = form.getByText('Choose a region to deploy to.')
    await expect(error).toBeVisible()
    const input = page.getByRole('combobox', { name: 'Deploy region' })
    await input.fill('lon')
    await page.getByRole('option', { name: 'London' }).click()
    await form.getByRole('button', { name: 'Deploy' }).click()
    await expect(page.getByTestId('region')).toHaveText('lhr1')
    await expect(error).toBeHidden()
  })

  test('Escape in the dialog closes the list, then clears, then closes the dialog', async ({
    visit,
    press,
  }) => {
    const page = await visit('/components/combobox')
    await press(page.getByRole('button', { name: 'Edit labels' }))
    const dialog = page.getByRole('dialog', { name: 'Edit labels' })
    const input = dialog.getByRole('combobox', { name: 'Labels' })
    await input.fill('help')
    await press(page.getByRole('option', { name: 'help wanted' }))
    await expect(page.getByTestId('issue-labels')).toHaveText('bug, help wanted')
    await expect(dialog).toBeVisible()

    await input.focus()
    await page.keyboard.press('ArrowDown')
    await expect(page.getByRole('listbox')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('listbox')).toBeHidden()
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('issue-labels')).toHaveText('none')
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })

  test('examples show their template and the CSS they use', async ({ visit, press }) => {
    const page = await visit('/components/combobox')
    const example = page.locator('section.example', { has: page.locator('#multiple') })
    await press(example.getByRole('tab', { name: 'CSS' }))
    const css = example.getByRole('tabpanel')
    await expect(css).toContainText('.combobox-chip {')
    await expect(css).not.toContainText('.combobox-trigger {')
  })
})
