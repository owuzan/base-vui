import { expect, test } from '../fixtures'

test.describe('Autocomplete page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/autocomplete')).text()
    expect(html).toContain('<h1 class="doc-title">Autocomplete</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).not.toContain('role="listbox"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
    expect(html).toContain('aria-label="Show time zones"')
    expect(html).not.toMatch(/<button[^>]*role="combobox"/)
  })

  test('the hero filters suggestions and fills the input', async ({ visit, press }) => {
    const page = await visit('/components/autocomplete')
    const input = page.getByRole('combobox', { name: 'Search tags' })
    await input.fill('comp')
    const listbox = page.getByRole('listbox')
    await expect(listbox.getByRole('option')).toHaveCount(7)
    await press(page.getByRole('option', { name: 'component: dialog' }))
    await expect(input).toHaveValue('component: dialog')
    await expect(listbox).toBeHidden()

    await input.fill('zzz')
    await expect(page.getByRole('status').filter({ hasText: 'No tags found.' })).toBeVisible()
  })

  test('async search shows status and server results', async ({ visit, press }) => {
    const page = await visit('/components/autocomplete')
    const input = page.getByRole('combobox', { name: 'Search movies' })
    await input.fill('the')
    await expect(page.getByRole('status').filter({ hasText: 'Searching' })).toBeVisible()
    await expect(page.getByRole('status').filter({ hasText: /\d+ results/ })).toBeVisible()
    await press(page.getByRole('option', { name: /The Matrix/ }))
    await expect(input).toHaveValue('The Matrix')
    await expect(page.getByTestId('movie-query')).toHaveText('The Matrix')
    await press(page.getByRole('button', { name: 'Clear search' }))
    await expect(input).toHaveValue('')
  })

  test('keyboard: inline completion, auto highlight and groups', async ({ visit, hasTouch }) => {
    test.skip(hasTouch, 'keyboard flows')
    const page = await visit('/components/autocomplete')

    const language = page.getByRole('combobox', { name: 'Language' })
    await language.fill('ty')
    await language.press('ArrowDown')
    await expect(language).toHaveValue('TypeScript')
    await language.press('Enter')
    await expect(language).toHaveValue('TypeScript')

    const command = page.getByRole('combobox', { name: 'Command' })
    await command.fill('toggle t')
    await expect(page.getByRole('option', { name: 'Toggle terminal' })).toHaveAttribute(
      'data-highlighted',
      '',
    )
    await command.press('Enter')
    await expect(page.getByTestId('command')).toHaveText('Toggle terminal')

    const zone = page.getByRole('combobox', { name: 'Time zone' })
    await zone.fill('lo')
    await expect(page.getByRole('group', { name: 'Americas' }).getByRole('option')).toHaveText([
      'Los Angeles',
      'São Paulo',
    ])
    await expect(page.getByRole('group', { name: 'Europe' }).getByRole('option')).toHaveText([
      'London',
    ])
    await zone.fill('paris')
    await expect(page.getByRole('group', { name: 'Americas' })).toHaveCount(0)
  })

  test('the limit hides extra matches and reports them', async ({ visit }) => {
    const page = await visit('/components/autocomplete')
    await page.getByRole('combobox', { name: 'Country' }).fill('a')
    await expect(page.getByRole('option')).toHaveCount(6)
    await expect(page.getByText(/more results\. Keep typing/)).toBeVisible()
  })

  test('the field validates and submits the typed text', async ({ visit, press }) => {
    const page = await visit('/components/autocomplete')
    const form = page.locator('form', { has: page.getByRole('combobox', { name: 'Office' }) })
    await press(form.getByRole('button', { name: 'Save' }))
    await expect(form.getByText('Enter the city you work from.')).toBeVisible()
    const input = form.getByRole('combobox', { name: 'Office' })
    await input.fill('Ber')
    await press(page.getByRole('option', { name: 'Berlin' }))
    await press(form.getByRole('button', { name: 'Save' }))
    await expect(form.getByText('Submitted: Berlin')).toBeVisible()
  })

  test('inside a dialog, Escape closes the popup before the dialog', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/autocomplete')
    await press(page.getByRole('button', { name: 'Share roadmap' }))
    const dialog = page.getByRole('dialog', { name: 'Share roadmap' })
    const input = dialog.getByRole('combobox', { name: 'Person' })
    await input.fill('a')
    await press(page.getByRole('option', { name: 'Alan Turing' }))
    await expect(dialog).toBeVisible()
    await press(dialog.getByRole('button', { name: 'Invite' }))
    await expect(dialog.getByRole('list', { name: 'People with access' })).toContainText(
      'Alan Turing',
    )
    if (hasTouch) return

    await input.fill('mar')
    await expect(page.getByRole('listbox')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('listbox')).toBeHidden()
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })
})
