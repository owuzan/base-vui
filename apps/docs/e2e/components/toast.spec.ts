import { expect, test } from '../fixtures'

test.describe('Toast page', () => {
  test('server HTML has the page content and no portaled viewports', async ({ request }) => {
    const html = await (await request.get('/components/toast')).text()
    expect(html).toContain('<h1 class="doc-title">Toast</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('Toast options')
    expect(html).toContain('class="shiki')
    expect(html).not.toContain('aria-label="Notifications"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('the hero stacks toasts and closes them', async ({ visit, press }) => {
    const page = await visit('/components/toast')
    await press(page.getByRole('button', { name: 'Publish post' }))
    await press(page.getByRole('button', { name: 'Publish post' }))
    const region = page.getByRole('region', { name: 'Notifications' }).filter({
      has: page.getByRole('dialog'),
    })
    await expect(region.getByRole('dialog')).toHaveCount(2)
    await expect(region.getByRole('dialog', { name: '2 posts published' })).toBeVisible()

    const front = region.getByRole('dialog', { name: '2 posts published' })
    await front.hover()
    await press(front.getByRole('button', { name: 'Dismiss notification' }))
    await expect(region.getByRole('dialog')).toHaveCount(1)
  })

  test('the undo action restores the archived conversation', async ({ visit, press }) => {
    const page = await visit('/components/toast')
    await press(page.getByRole('button', { name: 'Archive next' }))
    await expect(page.getByTestId('inbox')).toHaveText('2')
    const toast = page.getByRole('dialog', { name: 'Conversation archived' })
    await press(toast.getByRole('button', { name: 'Undo' }))
    await expect(page.getByTestId('inbox')).toHaveText('3')
    await expect(page.getByRole('dialog', { name: 'Conversation restored' })).toBeVisible()
    await expect(toast).toHaveCount(0)
  })

  test('promise toasts move from loading to success or error', async ({ visit, press }) => {
    const page = await visit('/components/toast')
    await press(page.getByRole('button', { name: 'Upload invoice' }))
    const loading = page.getByRole('dialog', { name: 'Uploading invoice.pdf' })
    await expect(loading).toHaveAttribute('data-type', 'loading')
    const done = page.getByRole('dialog', { name: 'Upload complete' })
    await expect(done).toHaveAttribute('data-type', 'success')

    await press(page.getByRole('button', { name: 'Upload recording' }))
    const failed = page.getByRole('dialog', { name: 'Upload failed' })
    await expect(failed).toHaveAttribute('data-type', 'error')
    await expect(failed).toContainText('The limit is 10 MB.')
  })

  test('adding a toast with the same id updates it', async ({ visit, press }) => {
    const page = await visit('/components/toast')
    const save = page.getByRole('button', { name: 'Save draft' })
    await press(save)
    await press(save)
    await press(save)
    const toast = page.getByRole('dialog', { name: 'Draft saved' })
    await expect(toast).toHaveCount(1)
    await expect(toast).toContainText('×3')
  })

  test('top toasts stack from the top of the screen', async ({ visit, press }) => {
    const page = await visit('/components/toast')
    await press(page.getByRole('button', { name: 'Send invite' }))
    const toast = page.getByRole('dialog', { name: 'Invitation sent' })
    await expect(toast).toBeVisible()
    await expect
      .poll(async () => (await toast.boundingBox())!.y)
      .toBeLessThan(page.viewportSize()!.height / 2)
  })

  test('the anchored toast sits above its button', async ({ visit, press }) => {
    const page = await visit('/components/toast')
    const button = page.getByRole('button', { name: 'Copy API key' })
    await press(button)
    const toast = page.getByRole('dialog').filter({ hasText: 'Copied to clipboard' })
    await expect(toast).toBeVisible()
    await expect(page.locator('.toast-anchored-positioner')).toHaveAttribute('data-side', 'top')
    const buttonBox = (await button.boundingBox())!
    await expect
      .poll(async () => (await toast.boundingBox())!.y + (await toast.boundingBox())!.height)
      .toBeLessThan(buttonBox.y)
  })

  test('toasts stay interactive while a modal dialog is open', async ({ visit, press }) => {
    const page = await visit('/components/toast')
    await press(page.getByRole('button', { name: 'Project settings' }))
    const dialog = page.getByRole('dialog', { name: 'Project settings' })
    await expect(dialog).toBeVisible()

    await press(dialog.getByRole('button', { name: 'More actions' }))
    await press(page.getByRole('menuitem', { name: 'Archive project' }))
    await expect(dialog).toContainText('This project is archived.')

    const toast = page.getByRole('dialog', { name: 'Project archived' })
    await expect(toast).toBeVisible()
    await press(toast.getByRole('button', { name: 'Undo' }))
    await expect(dialog).toBeVisible()
    await expect(dialog).toContainText('This project is active.')

    await press(dialog.getByRole('button', { name: 'Save' }))
    await expect(dialog).toBeHidden()
    await expect(page.getByRole('dialog', { name: 'Settings saved' })).toBeVisible()
  })

  test('F6 moves focus to the toasts and back', async ({ visit, press, hasTouch }) => {
    test.skip(hasTouch, 'keyboard flow')
    const page = await visit('/components/toast')
    const button = page.getByRole('button', { name: 'Publish post' })
    await press(button)
    await button.focus()
    await page.keyboard.press('F6')
    const region = page.getByRole('region', { name: 'Notifications' }).filter({
      has: page.getByRole('dialog', { name: 'Post published' }),
    })
    await expect(region).toBeFocused()
    await page.keyboard.press('F6')
    await expect(button).toBeFocused()
  })
})
