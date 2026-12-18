import { center, expect, section, test, touchDrag } from './fixtures'

test.describe('Toast', () => {
  test('stacks toasts up to the limit, expands on hover and closes them', async ({
    demo,
    press,
    mobile,
  }) => {
    const page = await demo('toast')
    const s = section(page, 'Stacked toasts')
    const viewport = page.locator('.td-viewport')
    const toasts = viewport.locator('.td-toast')
    for (let i = 0; i < 4; i++) await press(s.getByRole('button', { name: 'Default' }))
    await expect(toasts).toHaveCount(4)
    await expect(viewport.locator('.td-toast[data-limited]')).toHaveCount(1)
    await expect(viewport.locator('.td-toast[data-limited]')).toContainText('Toast 1')

    if (!mobile) {
      await toasts.first().hover()
      await expect(viewport).toHaveAttribute('data-expanded', '')
      await page.waitForTimeout(6000)
      await expect(toasts.filter({ hasText: 'Toast 4' })).toBeVisible()
    }

    const front = toasts.filter({ hasText: 'Toast 4' })
    if (mobile) await front.tap()
    await press(front.locator('button[aria-label="Close"]'))
    await expect(front).toHaveCount(0)
    await press(s.getByRole('button', { name: 'Close all' }))
    await expect(toasts).toHaveCount(0)
  })

  test('typed, action, deduplicated and rich toasts', async ({ demo, press }) => {
    const page = await demo('toast')
    const s = section(page, 'Stacked toasts')
    const toasts = page.locator('.td-toast')

    await press(s.getByRole('button', { name: 'Success' }))
    await expect(toasts.filter({ hasText: 'Saved' })).toHaveAttribute('data-type', 'success')
    await press(s.getByRole('button', { name: 'Error' }))
    await expect(toasts.filter({ hasText: 'Something went wrong' })).toHaveAttribute(
      'data-type',
      'error',
    )
    await press(s.getByRole('button', { name: 'Close all' }))
    await expect(toasts).toHaveCount(0)

    await press(s.getByRole('button', { name: 'With action' }))
    const archived = toasts.filter({ hasText: 'Message archived' })
    await expect(archived).toBeVisible()
    await press(archived.getByRole('button', { name: 'Undo' }))
    await expect(archived).toHaveCount(0)

    await press(s.getByRole('button', { name: 'Deduplicated' }))
    await press(s.getByRole('button', { name: 'Deduplicated' }))
    await expect(toasts.filter({ hasText: 'Draft saved' })).toHaveCount(1)
    await expect(toasts.filter({ hasText: 'Draft saved' })).toContainText('Saved 2 times')

    await press(s.getByRole('button', { name: 'Rich content' }))
    await expect(toasts.locator('em', { hasText: 'title' })).toBeVisible()
    await expect(toasts.locator('code', { hasText: 'VNode' })).toBeVisible()
  })

  test('promise and progress toasts update in place', async ({ demo, press }) => {
    const page = await demo('toast')
    const s = section(page, 'Stacked toasts')
    const toasts = page.locator('.td-toast')
    await press(s.getByRole('button', { name: 'Promise' }))
    await expect(toasts.filter({ hasText: 'Loading data…' })).toBeVisible()
    await expect(toasts.filter({ hasText: /Loaded|Failed/ })).toBeVisible({
      timeout: 4000,
    })

    await press(s.getByRole('button', { name: 'Update progress' }))
    const upload = toasts.filter({ hasText: /Upload/ })
    await expect(upload).toContainText('50%')
    await expect(upload).toContainText('Uploaded', { timeout: 4000 })
    await expect(upload).toHaveAttribute('data-type', 'success')
    await expect(upload).toHaveCount(0, { timeout: 6000 })
  })

  test('high priority toast stays until closed and F6 focuses the viewport', async ({
    demo,
    press,
    mobile,
  }) => {
    const page = await demo('toast')
    const s = section(page, 'Stacked toasts')
    await press(s.getByRole('button', { name: 'High priority' }))
    const urgent = page.locator('.td-toast').filter({ hasText: 'Connection lost' })
    await expect(urgent).toHaveAttribute('role', 'alertdialog')
    await page.waitForTimeout(5500)
    await expect(urgent).toBeVisible()
    if (!mobile) {
      await page.keyboard.press('F6')
      await expect(page.locator('.td-viewport')).toBeFocused()
      await page.keyboard.press('Tab')
      await expect(urgent).toBeFocused()
    }
    await press(urgent.locator('button[aria-label="Close"]'))
    await expect(urgent).toHaveCount(0)
  })

  test('anchored toast appears next to its anchor and times out', async ({ demo, press }) => {
    const page = await demo('toast')
    const copy = section(page, 'Anchored').getByRole('button', { name: 'Copy' })
    await press(copy)
    const toast = page.getByText('Copied!')
    await expect(toast).toBeVisible()
    const anchor = (await copy.boundingBox())!
    const box = (await toast.boundingBox())!
    expect(Math.abs(box.y + box.height - anchor.y)).toBeLessThan(60)
    await expect(toast).toBeHidden({ timeout: 4000 })
  })

  test('swiping a toast right or down dismisses it', async ({ demo, mobile }) => {
    test.skip(!mobile, 'touch only')
    const page = await demo('toast')
    const s = section(page, 'Stacked toasts')
    await s.getByRole('button', { name: 'Default' }).tap()
    const toast = page.locator('.td-toast').filter({ hasText: 'Toast 1' })
    await expect(toast).toBeVisible()
    const start = await center(toast.locator('.td-toast-title'))
    await touchDrag(page, start, { x: start.x + 10, y: start.y + 6 }, { steps: 3 })
    await expect(toast).toBeVisible()
    await touchDrag(page, start, { x: start.x + 150, y: start.y }, { steps: 8 })
    await expect(toast).toHaveCount(0)

    await s.getByRole('button', { name: 'Default' }).tap()
    const second = page.locator('.td-toast').filter({ hasText: 'Toast 2' })
    await expect(second).toBeVisible()
    const p = await center(second.locator('.td-toast-title'))
    await touchDrag(page, p, { x: p.x, y: p.y + 120 }, { steps: 8 })
    await expect(second).toHaveCount(0)
  })

  test('dragging a toast right with a mouse dismisses it', async ({ demo, mobile }) => {
    test.skip(mobile, 'pointer only')
    const page = await demo('toast')
    await section(page, 'Stacked toasts').getByRole('button', { name: 'Default' }).click()
    const toast = page.locator('.td-toast').filter({ hasText: 'Toast 1' })
    const { x, y } = await center(toast.locator('.td-toast-title'))
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(Math.min(x + 150, 1270), y, { steps: 8 })
    await page.mouse.up()
    await expect(toast).toHaveCount(0)
  })
})
