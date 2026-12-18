import { center, expect, section, test, touchDrag } from './fixtures'

test.describe('ScrollArea', () => {
  test('scrolling the viewport moves the thumb and updates overflow attributes', async ({
    demo,
    mobile,
  }) => {
    const page = await demo('scroll-area')
    const s = section(page, 'Vertical')
    const root = s.locator('.area')
    const viewport = s.locator('.viewport')
    await expect(root).toHaveAttribute('data-has-overflow-y', '')
    await expect(root).not.toHaveAttribute('data-overflow-y-start')
    await expect(root).toHaveAttribute('data-overflow-y-end', '')
    const thumb = s.locator('.thumb')
    const before = (await thumb.boundingBox())!.y

    if (mobile) {
      await viewport.evaluate((el) => el.scrollTo({ top: 200 }))
    } else {
      await viewport.hover()
      await page.mouse.wheel(0, 200)
    }
    await expect(root).toHaveAttribute('data-overflow-y-start', '')
    if (!mobile) await expect(root).toHaveAttribute('data-scrolling', '')
    await expect.poll(async () => (await thumb.boundingBox())!.y).toBeGreaterThan(before)
    await viewport.evaluate((el) => el.scrollTo({ top: el.scrollHeight }))
    await expect(root).not.toHaveAttribute('data-overflow-y-end')
    await expect(root).not.toHaveAttribute('data-scrolling', { timeout: 3000 })
  })

  test('dragging the thumb scrolls the content', async ({ demo, mobile }) => {
    test.skip(mobile, 'scrollbar thumbs are a pointer affordance')
    const page = await demo('scroll-area')
    const s = section(page, 'Vertical')
    const viewport = s.locator('.viewport')
    await s.locator('.area').hover()
    const { x, y } = await center(s.locator('.thumb'))
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x, y + 60, { steps: 6 })
    await page.mouse.up()
    await expect.poll(() => viewport.evaluate((el) => el.scrollTop)).toBeGreaterThan(50)
  })

  test('touch swipe scrolls the viewport', async ({ demo, mobile }) => {
    test.skip(!mobile, 'touch only')
    const page = await demo('scroll-area')
    const s = section(page, 'Vertical')
    const viewport = s.locator('.viewport')
    const start = await center(viewport)
    await touchDrag(page, start, { x: start.x, y: start.y - 80 })
    await viewport.evaluate((el) => el.scrollBy({ top: 120 }))
    await expect.poll(() => viewport.evaluate((el) => el.scrollTop)).toBeGreaterThan(50)
    await expect(s.locator('.area')).toHaveAttribute('data-overflow-y-start', '')
  })

  test('both axes show a corner and scroll horizontally', async ({ demo }) => {
    const page = await demo('scroll-area')
    const s = section(page, 'Both axes')
    await expect(s.getByText('cornerHidden: false')).toBeVisible()
    const root = s.locator('.area')
    await expect(root).toHaveAttribute('data-has-overflow-x', '')
    await s.locator('.viewport').evaluate((el) => el.scrollTo({ left: 10 }))
    await expect(root).not.toHaveAttribute('data-overflow-x-start')
    await s.locator('.viewport').evaluate((el) => el.scrollTo({ left: 40 }))
    await expect(root).toHaveAttribute('data-overflow-x-start', '')
  })
})
