import { expect, test } from '../fixtures'

test.describe('Styling guide', () => {
  test('server HTML has the guide content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/guides/styling')).text()
    expect(html).toContain('<h1 class="doc-title">Styling</h1>')
    expect(html).toContain('Tailwind CSS')
    expect(html).toContain('class="shiki')
    expect(html).not.toContain('role="menu"')
    expect(html).not.toContain('role="dialog"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('the sidebar links to the guide', async ({ visit, isMobile }) => {
    test.skip(isMobile, 'the sidebar is in a drawer on small screens')
    const page = await visit('/guides/installation')
    const link = page.getByRole('link', { name: 'Styling', exact: true }).first()
    await expect(link).toHaveAttribute('href', '/guides/styling')
  })

  test('plan cards follow the radio state', async ({ visit, press }) => {
    const page = await visit('/guides/styling')
    const team = page.getByRole('radio', { name: /Team/ })
    await press(team)
    await expect(page.getByTestId('plan')).toHaveText('team')
    await expect(team).toHaveAttribute('data-checked', '')
    await expect(page.getByRole('radio', { name: /Enterprise/ })).toHaveAttribute(
      'data-disabled',
      '',
    )
  })

  test('the menu matches its trigger width and scrolls its list', async ({ visit, press }) => {
    const page = await visit('/guides/styling')
    const trigger = page.getByRole('button', { name: 'Docs site' })
    await press(trigger)
    const menu = page.getByRole('menu')
    await expect(menu).toBeVisible()
    await expect(menu).not.toHaveAttribute('data-starting-style')
    const [menuBox, triggerBox] = await Promise.all([menu.boundingBox(), trigger.boundingBox()])
    expect(Math.round(menuBox!.width)).toBe(Math.round(triggerBox!.width))
    const viewport = menu.locator('.styling-menu-viewport')
    expect(await viewport.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true)
    await press(page.getByRole('menuitem', { name: 'Search indexer' }))
    await expect(page.getByTestId('project')).toHaveText('Search indexer')
    await expect(menu).toHaveCount(0)
  })

  test('the panel animates its height and unmounts after closing', async ({ visit, press }) => {
    const page = await visit('/guides/styling')
    const trigger = page.getByRole('button', { name: 'Changes' })
    await press(trigger)
    const item = page.getByRole('listitem').filter({ hasText: 'Preview deployments' })
    await expect(item).toBeVisible()
    await expect(trigger).toHaveAttribute('data-panel-open', '')
    await press(trigger)
    await expect(item).toBeHidden()
  })

  test('the keyframe popover runs its exit animation before unmounting', async ({
    visit,
    press,
  }) => {
    const page = await visit('/guides/styling')
    await press(page.getByRole('button', { name: 'Share' }))
    const popover = page.getByRole('dialog', { name: 'Share this dashboard' })
    await expect(popover).toBeVisible()
    await expect(popover).toHaveCSS('animation-name', 'styling-share-in')
    await popover.getByRole('button', { name: 'Done' }).click()
    await expect(popover).toHaveCount(0)
  })

  test('one button is both a tooltip trigger and a menu trigger', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/guides/styling')
    const trigger = page.getByRole('button', { name: 'More actions' })
    if (!hasTouch) {
      await trigger.hover()
      await expect(page.getByText('More actions', { exact: true }).last()).toBeVisible()
    }
    await press(trigger)
    await expect(trigger).toHaveAttribute('aria-haspopup', 'menu')
    await press(page.getByRole('menuitem', { name: 'Duplicate' }))
    await expect(page.getByTestId('last-action')).toHaveText('duplicate')
    await page.keyboard.press('Escape')
  })

  test('examples show the CSS from the site stylesheets', async ({ visit, press }) => {
    const page = await visit('/guides/styling')
    const example = page.locator('section.example', { has: page.locator('#keyframes') })
    await press(example.getByRole('tab', { name: 'CSS' }))
    const css = example.getByRole('tabpanel')
    await expect(css).toContainText('.styling-share-popup[data-ending-style]')
    await expect(css).toContainText('prefers-reduced-motion')
    await expect(css).not.toContainText('.styling-plan')
    await expect(page.locator('.code-block', { hasText: '@keyframes' }).first()).toBeAttached()
  })
})
