import { expect, test } from '../fixtures'

test.describe('Tooltip page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/tooltip')).text()
    expect(html).toContain('<h1 class="doc-title">Tooltip</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).not.toContain('role="tooltip"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('hovering a toolbar button describes it, neighbours open instantly', async ({
    visit,
    hasTouch,
  }) => {
    test.skip(hasTouch, 'tooltips open on hover and focus only')
    const page = await visit('/components/tooltip')
    const bold = page.getByRole('button', { name: 'Bold' })
    await bold.hover()
    const tooltip = page.getByRole('tooltip')
    await expect(tooltip).toHaveText('Bold ⌘B')
    await expect(bold).toHaveAttribute('aria-describedby', (await tooltip.getAttribute('id'))!)

    await page.getByRole('button', { name: 'Italic' }).hover()
    const italic = page.getByRole('tooltip').filter({ hasText: 'Italic' })
    await expect(italic).toHaveAttribute('data-instant', 'delay')
    await expect(page.getByRole('tooltip')).toHaveCount(1)
    await expect(page.getByRole('tooltip')).toHaveText('Italic ⌘I')
  })

  test('keyboard focus opens instantly and Escape closes', async ({ visit, hasTouch }) => {
    test.skip(hasTouch, 'keyboard flow')
    const page = await visit('/components/tooltip')
    await page.getByRole('button', { name: 'Bold' }).focus()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Shift+Tab')
    const tooltip = page.getByRole('tooltip')
    await expect(tooltip).toHaveText('Bold ⌘B')
    await expect(tooltip).toHaveAttribute('data-instant', 'focus')
    await page.keyboard.press('Escape')
    await expect(tooltip).toHaveCount(0)
  })

  test('the controlled copy button keeps its tooltip open to confirm', async ({
    visit,
    context,
    browserName,
    hasTouch,
  }) => {
    test.skip(hasTouch, 'hover only')
    if (browserName === 'chromium') await context.grantPermissions(['clipboard-write'])
    const page = await visit('/components/tooltip')
    const copy = page.getByRole('button', { name: 'Copy API key' })
    await copy.click()
    await expect(page.getByRole('tooltip')).toHaveText(
      browserName === 'chromium' ? 'Copied' : /^(Copied|Press ⌘C to copy)$/,
    )
    await expect(page.getByTestId('copy-open')).toHaveText('true')
    await page.mouse.move(0, 0)
    await expect(page.getByRole('tooltip')).toHaveCount(0)
    await expect(page.getByTestId('copy-open')).toHaveText('false')
  })

  test('the timeline tooltip follows the cursor and seeks on click', async ({
    visit,
    hasTouch,
  }) => {
    test.skip(hasTouch, 'hover only')
    const page = await visit('/components/tooltip')
    const timeline = page.getByRole('button', { name: /^Seek/ })
    await timeline.scrollIntoViewIfNeeded()
    const box = (await timeline.boundingBox())!
    const y = box.y + box.height / 2
    await page.mouse.move(box.x + box.width * 0.25, y)
    const tooltip = page.getByRole('tooltip')
    await expect(tooltip).toBeVisible()
    const first = (await tooltip.boundingBox())!.x
    await page.mouse.move(box.x + box.width * 0.75, y, { steps: 4 })
    await expect.poll(async () => (await tooltip.boundingBox())!.x).toBeGreaterThan(first + 50)
    await page.mouse.click(box.x + box.width / 2, y)
    await expect(page.getByTestId('playhead')).toHaveText('6:17')
  })

  test('detached triggers share one tooltip and the handle opens it', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/tooltip')
    await press(page.getByRole('button', { name: 'Who owns this?' }))
    const tooltip = page.getByRole('tooltip')
    await expect(tooltip).toContainText('Ada Lovelace')
    await expect(tooltip).toContainText('Owner')
    await expect(page.getByRole('button', { name: 'Ada Lovelace' })).toHaveAttribute(
      'data-popup-open',
    )
    if (hasTouch) return
    await page.getByRole('button', { name: 'Grace Hopper' }).hover()
    await expect(tooltip.locator('[data-current]')).toContainText('Maintainer')
    await expect(page.getByRole('tooltip')).toHaveCount(1)
  })

  test('a focusable disabled button still explains itself', async ({ visit, hasTouch }) => {
    test.skip(hasTouch, 'hover only')
    const page = await visit('/components/tooltip')
    const publish = page.getByRole('button', { name: 'Publish' })
    await expect(publish).toHaveAttribute('aria-disabled', 'true')
    await publish.hover()
    await expect(page.getByRole('tooltip')).toHaveText('Add a title before publishing')
    await page.getByRole('textbox', { name: 'Title' }).fill('v2.0')
    await expect(page.getByRole('tooltip')).toHaveCount(0)
    await expect(publish).not.toHaveAttribute('aria-disabled')
  })

  test('inside a dialog, Escape closes the tooltip before the dialog', async ({
    visit,
    hasTouch,
  }) => {
    test.skip(hasTouch, 'keyboard flow')
    const page = await visit('/components/tooltip')
    await page.getByRole('button', { name: 'Share document' }).click()
    const dialog = page.getByRole('dialog', { name: 'Share Q3 roadmap' })
    await expect(dialog).toBeVisible()
    const copy = dialog.getByRole('button', { name: 'Copy link' })
    await copy.focus()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Shift+Tab')
    await expect(page.getByRole('tooltip')).toHaveText('Copy link')
    await page.keyboard.press('Escape')
    await expect(page.getByRole('tooltip')).toHaveCount(0)
    await expect(dialog).toBeVisible()

    const settings = dialog.getByRole('button', { name: 'Link settings' })
    await settings.hover()
    await expect(page.getByRole('tooltip')).toHaveText('Link settings')
    await settings.click()
    await expect(page.getByRole('tooltip')).toHaveCount(0)
    await page.getByRole('menuitem', { name: 'Disable link' }).click()
    await expect(dialog.getByTestId('share-action')).toHaveText('Disabled link')
    await expect(dialog).toBeVisible()
    await expect(copy).toHaveAttribute('aria-disabled', 'true')
    await copy.click({ force: true })
    await expect(dialog.getByTestId('share-action')).toHaveText('Disabled link')
    await copy.focus()
    await expect(page.getByRole('tooltip')).toHaveText('Reset the link to copy it')
    await page.keyboard.press('Escape')
    await expect(page.getByRole('tooltip')).toHaveCount(0)
    await expect(dialog).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
  })
})
