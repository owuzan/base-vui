import { expect, test } from '../fixtures'

test.describe('Select page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/select')).text()
    expect(html).toContain('<h1 class="doc-title">Select</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).not.toContain('role="listbox"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('demos respond after hydration', async ({ visit, press }) => {
    const page = await visit('/components/select')
    await press(page.getByRole('combobox', { name: 'Region' }))
    await press(page.getByRole('option', { name: 'EU West' }))
    await expect(page.getByTestId('region')).toHaveText('eu-west')

    await press(page.getByRole('button', { name: 'Invite teammate' }))
    const dialog = page.getByRole('dialog', { name: 'Invite teammate' })
    await press(dialog.getByRole('combobox', { name: 'Role' }))
    await press(page.getByRole('option', { name: 'Admin' }))
    await expect(dialog.getByRole('combobox', { name: 'Role' })).toHaveText('Admin')
    await expect(dialog).toBeVisible()
  })

  test('examples show their template and the CSS they use', async ({ visit, press }) => {
    const page = await visit('/components/select')
    const example = page.locator('section.example', { has: page.locator('#groups') })
    await press(example.getByRole('tab', { name: 'CSS' }))
    const css = example.getByRole('tabpanel')
    await expect(css).toContainText('.popup-group-label {')
    await expect(css).not.toContainText('.dialog-popup')
  })

  test('selects overlap their trigger by default, in the page and in a dialog', async ({
    visit,
    hasTouch,
  }) => {
    test.skip(hasTouch, 'touch input always uses anchored positioning')
    const page = await visit('/components/select')
    await page.getByRole('combobox', { name: 'Region' }).click()
    const positioner = page.locator('.positioner')
    await expect(positioner).toHaveAttribute('data-side', 'none')
    await page.keyboard.press('Escape')

    await page.getByRole('button', { name: 'Invite teammate' }).click()
    const dialog = page.getByRole('dialog', { name: 'Invite teammate' })
    await dialog.getByRole('combobox', { name: 'Role' }).click()
    await expect(positioner).toHaveAttribute('data-side', 'none')
    const list = page.getByRole('listbox')
    await expect(page.getByRole('option', { name: 'Admin' })).toBeInViewport({ ratio: 1 })
    expect(await list.evaluate((el) => el.scrollHeight - el.clientHeight)).toBe(0)
  })

  test('the list scrolls inside a ScrollArea and keeps the highlighted item in view', async ({
    visit,
  }) => {
    const page = await visit('/components/select')
    await page.setViewportSize({ width: 1280, height: 150 })
    const trigger = page.getByRole('combobox', { name: 'Fruit' })
    await trigger.scrollIntoViewIfNeeded()
    await trigger.focus()
    await page.keyboard.press('ArrowDown')
    const list = page.getByRole('listbox')
    await expect(list).toHaveAttribute('data-has-overflow-y', '')
    await page.keyboard.press('End')
    await expect(page.getByRole('option', { name: 'Mango' })).toBeFocused()
    await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
    const [item, viewport] = await Promise.all([
      page.getByRole('option', { name: 'Mango' }).boundingBox(),
      list.boundingBox(),
    ])
    expect(item!.y + item!.height).toBeLessThanOrEqual(viewport!.y + viewport!.height + 2)
  })
})
