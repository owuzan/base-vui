import { expect, test } from '../fixtures'

test.describe('Listbox page', () => {
  test('server HTML has the page content and the lists, but no dialog', async ({ request }) => {
    const html = await (await request.get('/components/listbox')).text()
    expect(html).toContain('<h1 class="doc-title">Listbox</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).toContain('role="listbox"')
    expect(html).toContain('aria-selected="true"')
    expect(html).not.toContain('role="dialog"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('single selection is controlled with v-model', async ({ visit, press }) => {
    const page = await visit('/components/listbox')
    const list = page.getByRole('listbox', { name: 'Shipping method' })
    await press(list.getByRole('option', { name: /Overnight/ }))
    await expect(page.getByTestId('shipping')).toHaveText('overnight')
    await expect(list.getByRole('option', { name: /Overnight/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await press(page.getByRole('button', { name: 'Upgrade to Express' }))
    await expect(list.getByRole('option', { name: /Express/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await press(page.getByRole('button', { name: 'Clear' }))
    await expect(page.getByTestId('shipping')).toHaveText('none')
    await expect(list.getByRole('option', { selected: true })).toHaveCount(0)
  })

  test('keyboard moves focus and selects, Label focuses the list', async ({ visit, hasTouch }) => {
    test.skip(hasTouch, 'keyboard flow')
    const page = await visit('/components/listbox')
    await page.locator('.listbox-label', { hasText: /^Up next$/ }).click()
    const list = page.getByRole('listbox', { name: 'Up next' })
    await expect(list.getByRole('option', { name: /Paper Moons/ })).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(list.getByRole('option', { name: /Static Bloom/ })).toBeFocused()
    await expect(list.getByRole('option', { name: /Static Bloom/ })).toHaveAttribute(
      'data-highlighted',
    )
    await page.keyboard.press('Enter')
    await expect(list.getByRole('option', { name: /Static Bloom/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await page.keyboard.press('End')
    await expect(list.getByRole('option', { name: /Glass Houses/ })).toBeFocused()
    await page.keyboard.type('h')
    await expect(list.getByRole('option', { name: /Harbor Lights/ })).toBeFocused()
  })

  test('multiple selection toggles items and selects ranges', async ({ visit, press }) => {
    const page = await visit('/components/listbox')
    const list = page.getByRole('listbox', { name: 'Labels' })
    await expect(list).toHaveAttribute('aria-multiselectable', 'true')
    await expect(page.getByTestId('labels-count')).toHaveText('2')
    await press(list.getByRole('option', { name: 'Bug' }))
    await expect(page.getByTestId('labels-count')).toHaveText('1')
    await press(list.getByRole('option', { name: 'Documentation' }))
    await expect(page.getByTestId('labels-count')).toHaveText('2')
  })

  test('opt-in selection replaces on press and follows focus', async ({ visit, hasTouch }) => {
    test.skip(hasTouch, 'modifier keys and arrow keys')
    const page = await visit('/components/listbox')
    const list = page.getByRole('listbox', { name: 'Project files' })
    await list.getByRole('option', { name: /cover\.png/ }).click()
    await expect(page.getByTestId('files')).toHaveText('cover.png')
    await list.getByRole('option', { name: /notes\.md/ }).click({ modifiers: ['ControlOrMeta'] })
    await expect(page.getByTestId('files')).toHaveText('cover.png, notes.md')
    await page.keyboard.press('ArrowDown')
    await expect(page.getByTestId('files')).toHaveText('moodboard.png')
  })

  test('groups label their items and disabled items cannot be selected', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/listbox')
    const list = page.getByRole('listbox', { name: 'Assign to' })
    await expect(list.getByRole('group', { name: 'Engineering' })).toBeVisible()
    const away = list.getByRole('option', { name: /Priya Nair/ })
    await expect(away).toHaveAttribute('aria-disabled', 'true')
    await (hasTouch ? away.tap({ force: true }) : away.click({ force: true }))
    await expect(away).toHaveAttribute('aria-selected', 'false')
    await press(list.getByRole('option', { name: /Lena Okafor/ }))
    await expect(list.getByRole('option', { name: /Lena Okafor/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })

  test('horizontal list moves with left and right arrows', async ({ visit, hasTouch }) => {
    test.skip(hasTouch, 'keyboard flow')
    const page = await visit('/components/listbox')
    const list = page.getByRole('listbox', { name: 'Text alignment' })
    await expect(list).toHaveAttribute('aria-orientation', 'horizontal')
    await list.getByRole('option', { name: 'Align left' }).focus()
    await page.keyboard.press('ArrowRight')
    await expect(list.getByRole('option', { name: 'Align center' })).toBeFocused()
    await page.keyboard.press('Space')
    await expect(page.getByTestId('alignment')).toHaveText('center')
  })

  test('long list scrolls the focused item into view', async ({ visit, hasTouch }) => {
    test.skip(hasTouch, 'keyboard flow')
    const page = await visit('/components/listbox')
    const list = page.getByRole('listbox', { name: 'Time zone' })
    await list.getByRole('option', { name: /New York/ }).focus()
    await page.keyboard.press('End')
    const last = list.getByRole('option', { name: /Auckland/ })
    await expect(last).toBeFocused()
    await expect(last).toBeInViewport()
    const viewport = page.locator('.listbox-viewport')
    expect(await viewport.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
  })

  test('the listbox works inside a dialog and Escape closes it', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/listbox')
    await press(page.getByRole('button', { name: 'Move file' }))
    const dialog = page.getByRole('dialog', { name: /Move/ })
    const list = dialog.getByRole('listbox', { name: 'Folders' })
    await expect(list.getByRole('option', { name: /Inbox/ })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
    await expect(dialog.getByRole('button', { name: 'Move' })).toBeDisabled()
    await press(list.getByRole('option', { name: /Invoices/ }))
    await press(dialog.getByRole('button', { name: 'Move' }))
    await expect(dialog).toBeHidden()
    await expect(page.getByTestId('location')).toHaveText('Invoices')

    if (hasTouch) return
    await page.getByRole('button', { name: 'Move file' }).click()
    await expect(dialog).toBeVisible()
    await dialog.getByRole('option', { name: /Contracts/ }).click()
    await expect(dialog.getByRole('option', { name: /Contracts/ })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(page.getByTestId('location')).toHaveText('Invoices')
  })

  test('examples show their template and the CSS they use', async ({ visit, press }) => {
    const page = await visit('/components/listbox')
    const example = page.locator('section.example', { has: page.locator('#groups') })
    await press(example.getByRole('tab', { name: 'CSS' }))
    const css = example.getByRole('tabpanel')
    await expect(css).toContainText('.listbox-group-label {')
    await expect(css).not.toContainText('.listbox-segment')
  })
})
