import { expect, test, exampleSection } from '../fixtures'

test.describe('Drawer page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/drawer')).text()
    expect(html).toContain('<h1 class="doc-title">Drawer</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).not.toContain('role="dialog"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('the hero opens and closes', async ({ visit, press }) => {
    const page = await visit('/components/drawer')
    await press(page.getByRole('button', { name: 'Share project' }))
    const drawer = page.getByRole('dialog', { name: 'Share project' })
    await expect(drawer).toBeVisible()
    await expect(drawer).toHaveAttribute('data-swipe-direction', 'down')
    await press(drawer.getByRole('button', { name: 'Done' }))
    await expect(drawer).toHaveCount(0)
  })

  test('the controlled drawer reports why it closed', async ({ visit, press, hasTouch }) => {
    const page = await visit('/components/drawer')
    const trigger = page.getByRole('button', { name: 'Edit profile' })
    await press(trigger)
    const drawer = page.getByRole('dialog', { name: 'Edit profile' })
    await expect(page.getByTestId('profile-open')).toHaveText('yes')
    await page.keyboard.press('Escape')
    await expect(drawer).toHaveCount(0)
    await expect(page.getByTestId('profile-reason')).toHaveText('escape-key')
    // Safari does not focus a tapped button, so focus returns to where it was before.
    if (!hasTouch) await expect(trigger).toBeFocused()

    await press(trigger)
    await press(drawer.getByRole('button', { name: 'Save changes' }))
    await expect(drawer).toHaveCount(0)
    await expect(page.getByTestId('profile-open')).toHaveText('no')
    await expect(page.getByTestId('profile-reason')).toHaveText('saved')
  })

  test('nested drawers stack and Escape closes one level at a time', async ({ visit, press }) => {
    const page = await visit('/components/drawer')
    await press(page.getByRole('button', { name: 'Account' }))
    const account = page.getByRole('dialog', { name: 'Account' })
    await press(account.getByRole('button', { name: 'Security' }))
    const sessions = page.getByRole('dialog', { name: 'Active sessions' })
    await expect(sessions).toBeVisible()
    await expect(page.locator('.drawer-stack').first()).toHaveAttribute(
      'data-nested-drawer-open',
      '',
    )
    await page.keyboard.press('Escape')
    await expect(sessions).toHaveCount(0)
    await expect(account).toBeVisible()
    await expect(account).not.toHaveAttribute('data-nested-drawer-open')
  })

  test('snap points expand the sheet when it is dragged up', async ({ visit, hasTouch }) => {
    test.skip(hasTouch, 'drags with the mouse')
    const page = await visit('/components/drawer')
    await page.getByRole('button', { name: 'Track order' }).click()
    const sheet = page.getByRole('dialog', { name: /Arriving today/ })
    await expect(page.getByTestId('snap-point')).toHaveText('16rem')
    await expect(sheet).not.toHaveAttribute('data-expanded')
    const handle = await sheet.locator('.drawer-handle').boundingBox()
    const x = handle!.x + handle!.width / 2
    const y = handle!.y + handle!.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    for (let step = 1; step <= 10; step++) await page.mouse.move(x, y - step * 40)
    await page.waitForTimeout(150)
    await page.mouse.up()
    await expect(page.getByTestId('snap-point')).toHaveText('1')
    await expect(sheet).toHaveAttribute('data-expanded', '')
  })

  test('the indent steps back while the drawer is open', async ({ visit, press }) => {
    const page = await visit('/components/drawer')
    const indent = page.locator('.drawer-indent')
    await expect(indent).not.toHaveAttribute('data-active')
    await press(page.getByRole('button', { name: 'Checkout' }))
    const drawer = page.getByRole('dialog', { name: /Pay/ })
    await expect(drawer).toBeVisible()
    await expect(indent).toHaveAttribute('data-active', '')
    expect(await drawer.evaluate((el) => !!el.closest('.drawer-frame'))).toBe(true)
    await press(drawer.getByRole('button', { name: 'Confirm payment' }))
    await expect(indent).not.toHaveAttribute('data-active')
  })

  test('the non-modal drawer stays open on outside presses', async ({ visit, press }) => {
    const page = await visit('/components/drawer')
    await press(page.getByRole('button', { name: 'Play album' }))
    const player = page.getByRole('dialog', { name: 'Blue Hour' })
    await expect(player).toContainText('Playing')
    await press(page.getByRole('heading', { name: 'Non-modal' }))
    await expect(player).toBeVisible()
    await press(player.getByRole('button', { name: 'Pause' }))
    await expect(player).toContainText('Paused')
    await press(player.getByRole('button', { name: 'Close player' }))
    await expect(player).toHaveCount(0)
  })

  test('the swipe area opens the drawer by dragging from the edge', async ({ visit, hasTouch }) => {
    test.skip(hasTouch, 'drags with the mouse')
    const page = await visit('/components/drawer')
    const frame = page.locator('.drawer-frame', { has: page.locator('.drawer-swipe-area') })
    await frame.scrollIntoViewIfNeeded()
    const area = await frame.locator('.drawer-swipe-area').boundingBox()
    const x = area!.x + area!.width / 2
    const y = area!.y + area!.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    for (let step = 1; step <= 10; step++) await page.mouse.move(x - step * 25, y)
    await page.mouse.up()
    await expect(page.getByRole('dialog', { name: 'Folders' })).toBeVisible()
  })

  test('detached triggers pass their payload', async ({ visit, press }) => {
    const page = await visit('/components/drawer')
    await press(page.getByRole('button', { name: 'View INV-1043' }))
    const drawer = page.getByRole('dialog', { name: 'INV-1043' })
    await expect(drawer).toContainText('Billed to Globex.')
    await expect(drawer).toContainText('$640.00')
  })

  test('popups, alert dialogs and toasts layer over the drawer', async ({
    visit,
    press,
    dismissToast,
  }) => {
    const page = await visit('/components/drawer')
    await press(page.getByRole('button', { name: 'New issue' }))
    const drawer = page.getByRole('dialog', { name: 'New issue' })
    await press(drawer.getByRole('combobox', { name: 'Priority' }))
    await press(page.getByRole('option', { name: 'Urgent' }))
    await expect(drawer.getByRole('combobox', { name: 'Priority' })).toHaveText('Urgent')
    await expect(drawer).toBeVisible()

    await press(drawer.getByRole('button', { name: 'Save draft' }))
    const toast = page.getByRole('dialog', { name: 'Draft saved' })
    await expect(toast).toBeVisible()
    await dismissToast(toast)
    await expect(toast).toHaveCount(0)
    await expect(drawer).toBeVisible()

    await press(drawer.getByRole('button', { name: 'Discard' }))
    const confirm = page.getByRole('alertdialog', { name: 'Discard this issue?' })
    await page.keyboard.press('Escape')
    await expect(confirm).toHaveCount(0)
    await expect(drawer).toBeVisible()
    await press(drawer.getByRole('button', { name: 'Discard' }))
    await press(confirm.getByRole('button', { name: 'Discard' }))
    await expect(drawer).toHaveCount(0)
  })

  test('examples show the CSS they use', async ({ visit, press }) => {
    const page = await visit('/components/drawer')
    const demo = exampleSection(page, 'controlled')
    await press(demo.getByRole('tab', { name: 'CSS' }))
    const css = demo.getByRole('tabpanel')
    await expect(css).toContainText('.drawer-panel {')
    await expect(css).not.toContainText('.drawer-sheet')
  })
})
