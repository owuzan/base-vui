import { expect, test } from '../fixtures'

test.describe('Toggle Group page', () => {
  test('server HTML has the groups and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/toggle-group')).text()
    expect(html).toContain('<h1 class="doc-title">Toggle Group</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).toContain('aria-label="Text alignment"')
    expect(html).toContain('data-orientation="vertical"')
    expect(html).not.toContain('role="dialog"')
    expect(html).not.toContain('role="tooltip"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('hero: a single pressed toggle at a time', async ({ visit, press }) => {
    const page = await visit('/components/toggle-group')
    const group = page.getByRole('group', { name: 'Text alignment' })
    const left = group.getByRole('button', { name: 'Align left' })
    const center = group.getByRole('button', { name: 'Align center' })
    await expect(left).toHaveAttribute('aria-pressed', 'true')
    await press(center)
    await expect(center).toHaveAttribute('aria-pressed', 'true')
    await expect(center).toHaveAttribute('data-pressed', '')
    await expect(left).toHaveAttribute('aria-pressed', 'false')
  })

  test('hero: one tab stop on the pressed toggle, arrows move focus and wrap', async ({
    visit,
    hasTouch,
  }) => {
    test.skip(hasTouch, 'keyboard flow')
    const page = await visit('/components/toggle-group')
    const group = page.getByRole('group', { name: 'Text alignment' })
    const left = group.getByRole('button', { name: 'Align left' })
    const right = group.getByRole('button', { name: 'Align right' })
    await expect(left).toHaveAttribute('tabindex', '0')
    await expect(right).toHaveAttribute('tabindex', '-1')

    await left.focus()
    await page.keyboard.press('ArrowLeft')
    await expect(right).toBeFocused()
    await page.keyboard.press('Home')
    await expect(left).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('Space')
    await expect(group.getByRole('button', { name: 'Align center' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  test('multiple and controlled groups update their readouts', async ({ visit, press }) => {
    const page = await visit('/components/toggle-group')
    const formatting = page.getByRole('group', { name: 'Text formatting' })
    await expect(page.getByTestId('marks')).toHaveText('bold, italic')
    await press(formatting.getByRole('button', { name: 'Underline' }))
    await press(formatting.getByRole('button', { name: 'Bold' }))
    await expect(page.getByTestId('marks')).toHaveText('italic, underline')

    const filters = page.getByRole('group', { name: 'Filter by status' })
    await expect(page.getByTestId('issue-count')).toHaveText('4')
    await press(filters.getByRole('button', { name: 'Closed' }))
    await expect(page.getByTestId('issue-count')).toHaveText('5')
    await press(page.getByRole('button', { name: 'Clear filters' }))
    await expect(page.getByTestId('issue-count')).toHaveText('0')
    await expect(
      page.getByRole('list', { name: 'Issues' }).getByText('No issues match these filters.'),
    ).toBeVisible()
    await expect(filters.getByRole('button', { name: 'Open' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  test('canceling the change keeps one toggle pressed', async ({ visit, press }) => {
    const page = await visit('/components/toggle-group')
    const layout = page.getByRole('group', { name: 'Layout' })
    const list = layout.getByRole('button', { name: 'List' })
    await press(list)
    await expect(list).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByTestId('layout')).toHaveText('list')
    await press(layout.getByRole('button', { name: 'Grid' }))
    await expect(page.getByTestId('layout')).toHaveText('grid')
    await expect(page.getByRole('list', { name: 'Files' })).toHaveAttribute('data-view', 'grid')
  })

  test('vertical group uses up and down arrows and shows tooltips', async ({ visit, hasTouch }) => {
    test.skip(hasTouch, 'keyboard and hover flow')
    const page = await visit('/components/toggle-group')
    const tools = page.getByRole('group', { name: 'Tools' })
    await tools.getByRole('button', { name: 'Select' }).focus()
    await page.keyboard.press('ArrowDown')
    const hand = tools.getByRole('button', { name: 'Hand' })
    await expect(hand).toBeFocused()
    await expect(page.getByRole('tooltip')).toHaveText(/Hand/)
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('tool')).toHaveText('hand')
    await page.keyboard.press('ArrowRight')
    await expect(hand).toBeFocused()
  })

  test('disabled group and disabled toggle ignore input', async ({ visit, press, hasTouch }) => {
    const page = await visit('/components/toggle-group')
    const quality = page.getByRole('group', { name: 'Video quality' })
    await expect(quality.getByRole('button', { name: /4K/ })).toBeDisabled()
    if (!hasTouch) {
      await quality.getByRole('button', { name: '1440p' }).focus()
      await page.keyboard.press('ArrowRight')
      await expect(quality.getByRole('button', { name: '720p' })).toBeFocused()
    }

    await press(page.getByRole('switch', { name: 'Adjust quality automatically' }))
    await expect(quality).toHaveAttribute('data-disabled', '')
    await expect(quality.getByRole('button', { name: '720p' })).toBeDisabled()
  })

  test('dialog: groups work, a toast shows while the modal is open', async ({ visit, press }) => {
    const page = await visit('/components/toggle-group')
    await press(page.getByRole('button', { name: 'Notification settings' }))
    const dialog = page.getByRole('dialog', { name: 'Notifications' })
    const channels = dialog.getByRole('group', { name: 'Channels' })
    await press(channels.getByRole('button', { name: 'SMS' }))
    await expect(channels.getByRole('button', { name: 'SMS' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    const daily = dialog.getByRole('group', { name: 'Summary' }).getByRole('button', {
      name: 'Daily',
    })
    await press(daily)
    await expect(daily).toHaveAttribute('aria-pressed', 'true')

    await press(dialog.getByRole('button', { name: 'Send test' }))
    await expect(
      page.locator('.toast-description', { hasText: 'Delivered by 3 channels.' }),
    ).toBeVisible()
    await expect(dialog).toBeVisible()

    await press(dialog.getByRole('button', { name: 'Save' }))
    await expect(dialog).toHaveCount(0)
    await expect(page.getByRole('heading', { name: 'Preferences saved' })).toBeVisible()
  })

  test('dialog: Escape closes the dialog from inside a group', async ({ visit, hasTouch }) => {
    test.skip(hasTouch, 'keyboard flow')
    const page = await visit('/components/toggle-group')
    await page.getByRole('button', { name: 'Notification settings' }).click()
    const dialog = page.getByRole('dialog', { name: 'Notifications' })
    const email = dialog.getByRole('button', { name: 'Email' })
    await email.focus()
    await page.keyboard.press('ArrowRight')
    await expect(dialog.getByRole('button', { name: 'Push' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Notification settings' })).toBeFocused()
  })
})
