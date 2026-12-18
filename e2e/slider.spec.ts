import { center, expect, section, test, touchDrag, type Locator, type Page } from './fixtures'

async function drag(page: Page, thumb: Locator, dx: number, dy: number, mobile: boolean) {
  const { x, y } = await center(thumb)
  if (mobile) {
    await touchDrag(page, { x, y }, { x: x + dx, y: y + dy })
    return
  }
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + dx, y + dy, { steps: 8 })
  await page.mouse.up()
}

test.describe('Slider', () => {
  test('dragging the thumb changes and commits the value', async ({ demo, mobile }) => {
    const page = await demo('slider')
    const s = section(page, 'Single')
    const thumb = s.getByRole('slider', { name: 'Volume' })
    await expect(thumb).toHaveAttribute('aria-valuenow', '40')
    const track = (await s.locator('.track').boundingBox())!
    await drag(page, s.locator('.thumb'), track.width * 0.3, 0, mobile)
    await expect
      .poll(async () => Number(await thumb.getAttribute('aria-valuenow')))
      .toBeGreaterThan(60)
    const value = await thumb.getAttribute('aria-valuenow')
    await expect(s.getByText(`Committed: ${value}`)).toBeVisible()
    await expect(s.locator('.slider')).not.toHaveAttribute('data-dragging')
  })

  test('pressing the track jumps the thumb to the pointer', async ({ demo, press }) => {
    const page = await demo('slider')
    const s = section(page, 'Single')
    const thumb = s.getByRole('slider', { name: 'Volume' })
    const track = (await s.locator('.track').boundingBox())!
    if (await page.evaluate(() => 'ontouchstart' in window)) {
      await page.touchscreen.tap(track.x + track.width * 0.9, track.y + track.height / 2)
    } else {
      await page.mouse.click(track.x + track.width * 0.9, track.y + track.height / 2)
    }
    void press
    await expect
      .poll(async () => Number(await thumb.getAttribute('aria-valuenow')))
      .toBeGreaterThan(80)
  })

  test('keyboard steps, pages and jumps to the ends', async ({ demo }) => {
    const page = await demo('slider')
    const thumb = section(page, 'Single').getByRole('slider', { name: 'Volume' })
    await thumb.focus()
    await page.keyboard.press('ArrowRight')
    await expect(thumb).toHaveAttribute('aria-valuenow', '41')
    await page.keyboard.press('Shift+ArrowRight')
    await expect(thumb).toHaveAttribute('aria-valuenow', '51')
    await page.keyboard.press('PageDown')
    await expect(thumb).toHaveAttribute('aria-valuenow', '41')
    await page.keyboard.press('End')
    await expect(thumb).toHaveAttribute('aria-valuenow', '100')
    await page.keyboard.press('Home')
    await expect(thumb).toHaveAttribute('aria-valuenow', '0')
    await expect(section(page, 'Single').getByText('Committed: 0')).toBeVisible()
  })

  test('form slider reports value and name on event.target', async ({ demo }) => {
    const page = await demo('slider')
    const s = section(page, 'Form libraries')
    const thumb = s.getByRole('slider', { name: 'Brightness' })
    await thumb.focus()
    await page.keyboard.press('ArrowLeft')
    await expect(s.getByText(/"value":69/)).toBeVisible()
    await expect(s.getByText(/"name":"brightness"/)).toBeVisible()
  })

  test('range thumbs keep their minimum distance and push each other', async ({ demo, mobile }) => {
    const page = await demo('slider')
    const s = section(page, 'Range')
    const min = s.getByRole('slider', { name: 'Minimum' })
    const max = s.getByRole('slider', { name: 'Maximum' })
    await expect(min).toHaveAttribute('aria-valuenow', '20')
    await expect(max).toHaveAttribute('aria-valuenow', '60')
    await expect(s.getByText('$20 – $60')).toBeVisible()
    await max.focus()
    for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowLeft')
    await expect(max).toHaveAttribute('aria-valuenow', '40')
    await page.keyboard.press('End')
    await expect(max).toHaveAttribute('aria-valuenow', '500')
    const track = (await s.locator('.track').boundingBox())!
    await drag(page, s.locator('.thumb').first(), track.width * 0.5, 0, mobile)
    const low = Number(await min.getAttribute('aria-valuenow'))
    expect(low).toBeGreaterThan(200)
    await max.focus()
    await page.keyboard.press('Home')
    await expect(max).toHaveAttribute('aria-valuenow', String(low + 20))
  })

  test('swap collision lets thumbs pass each other and vertical uses up and down', async ({
    demo,
    mobile,
  }) => {
    const page = await demo('slider')
    const s = section(page, 'Swap collisions')
    const start = s.getByRole('slider', { name: 'Start' })
    const end = s.getByRole('slider', { name: 'End' })
    const track = (await s.locator('.track').first().boundingBox())!
    await drag(page, s.locator('.thumb').first(), track.width * 0.6, 0, mobile)
    const values = [
      Number(await start.getAttribute('aria-valuenow')),
      Number(await end.getAttribute('aria-valuenow')),
    ].sort((a, b) => a - b)
    expect(values[0]).toBe(70)
    expect(values[1]).toBeGreaterThan(70)

    const vertical = s.getByRole('slider', { name: 'Vertical' })
    await expect(vertical).toHaveAttribute('aria-orientation', 'vertical')
    await vertical.focus()
    await page.keyboard.press('ArrowUp')
    await expect(vertical).toHaveAttribute('aria-valuenow', '51')

    const disabled = s.getByRole('slider', { name: 'Disabled' })
    await expect(disabled).toBeDisabled()
  })
})
