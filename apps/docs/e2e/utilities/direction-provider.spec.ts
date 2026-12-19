import { expect, test } from '../fixtures'

test.describe('Direction Provider page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/utilities/direction-provider')).text()
    expect(html).toContain('<h1 class="doc-title">Direction Provider</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('id="api-direction-provider"')
    expect(html).toContain('id="api-use-direction"')
    expect(html).toContain('class="shiki')
    expect(html).toContain('dir="rtl"')
    expect(html).not.toContain('role="menu"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('arrow keys follow the visual order in right to left', async ({ visit }) => {
    const page = await visit('/utilities/direction-provider')
    const volume = page.getByRole('slider', { name: 'مستوى الصوت' })
    await volume.focus()
    await page.keyboard.press('ArrowLeft')
    await expect(volume).toHaveAttribute('aria-valuenow', '26')
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    await expect(volume).toHaveAttribute('aria-valuenow', '24')
  })

  test('switching the direction flips tabs and slider keys', async ({ visit, press }) => {
    const page = await visit('/utilities/direction-provider')
    const example = page.locator('section.example', { has: page.locator('#switching-direction') })
    const brightness = example.getByRole('slider', { name: 'Brightness' })
    await expect(example.getByTestId('direction')).toHaveText('rtl')

    await example.getByRole('tab', { name: 'Overview' }).focus()
    await page.keyboard.press('ArrowLeft')
    await expect(example.getByRole('tab', { name: 'Deployments' })).toBeFocused()
    await brightness.focus()
    await page.keyboard.press('ArrowLeft')
    await expect(brightness).toHaveAttribute('aria-valuenow', '61')

    await press(example.getByRole('button', { name: 'Left to right' }))
    await expect(example.getByTestId('direction')).toHaveText('ltr')
    await expect(example.locator('[dir="ltr"]')).toHaveCount(1)
    await press(example.getByRole('button', { name: 'Left to right' }))
    await expect(example.getByTestId('direction')).toHaveText('ltr')

    await example.getByRole('tab', { name: 'Overview' }).focus()
    await page.keyboard.press('ArrowRight')
    await expect(example.getByRole('tab', { name: 'Deployments' })).toBeFocused()
    await brightness.focus()
    await page.keyboard.press('ArrowLeft')
    await expect(brightness).toHaveAttribute('aria-valuenow', '60')
  })

  test('portaled menus keep the direction and open submenus to the left', async ({
    visit,
    press,
  }) => {
    const page = await visit('/utilities/direction-provider')
    await press(page.getByRole('button', { name: 'المستند' }))
    const menu = page.getByRole('menu').first()
    await expect(menu).toBeVisible()
    await expect(page.locator('.positioner[dir="rtl"]')).toHaveCount(1)
    expect(await menu.evaluate((el) => getComputedStyle(el).direction)).toBe('rtl')

    const trigger = page.getByRole('menuitem', { name: 'نقل إلى' })
    await trigger.focus()
    await page.keyboard.press('ArrowLeft')
    const submenu = page.getByRole('menu').nth(1)
    await expect(submenu).toBeVisible()
    await expect(page.locator('.positioner').nth(1)).toHaveAttribute('data-side', 'inline-end')
    const [parent, child] = await Promise.all([menu.boundingBox(), submenu.boundingBox()])
    expect(child!.x + child!.width / 2).toBeLessThan(parent!.x)
    await press(page.getByRole('menuitem', { name: 'المسودات' }))
    await expect(page.getByTestId('menu-action')).toHaveText('المسودات')
  })
})
