import { expect, test } from '../fixtures'

test.describe('Slider page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/slider')).text()
    expect(html).toContain('<h1 class="doc-title">Slider</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).toContain('type="range"')
    expect(html).not.toContain('role="dialog"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('sliders respond to the keyboard after hydration', async ({ visit }) => {
    const page = await visit('/components/slider')
    const volume = page.getByRole('slider', { name: 'Volume' })
    await volume.focus()
    await page.keyboard.press('ArrowRight')
    await expect(volume).toHaveAttribute('aria-valuenow', '41')
    await page.keyboard.press('End')
    await expect(volume).toHaveAttribute('aria-valuenow', '100')

    const max = page.getByRole('slider', { name: 'Maximum price' })
    await max.focus()
    await page.keyboard.press('Home')
    await expect(max).toHaveAttribute('aria-valuenow', '170')
    await expect(page.getByTestId('price-committed')).toHaveText('$120 – $170')

    const fan = page.getByRole('slider', { name: 'Fan speed' })
    await expect(fan).toHaveAttribute('aria-valuetext', 'Medium')
    await fan.focus()
    await page.keyboard.press('ArrowRight')
    await expect(fan).toHaveAttribute('aria-valuetext', 'High')
    await expect(
      page.locator('section.example', { has: page.locator('#steps') }).locator('.slider-value'),
    ).toHaveText('High')

    const bass = page.getByRole('slider', { name: 'Bass' })
    await bass.focus()
    await page.keyboard.press('ArrowUp')
    await expect(bass).toHaveAttribute('aria-valuetext', '+5 dB')
  })

  test('a press on the track moves the thumb', async ({ visit, hasTouch }) => {
    test.skip(hasTouch, 'pointer positions are checked with a mouse')
    const page = await visit('/components/slider')
    const control = page.locator('.slider-control').first()
    const box = (await control.boundingBox())!
    await page.mouse.click(box.x + box.width * 0.75, box.y + box.height / 2)
    await expect(page.getByRole('slider', { name: 'Volume' })).toHaveAttribute(
      'aria-valuenow',
      '75',
    )
  })

  test('validates and submits inside a form', async ({ visit, press }) => {
    const page = await visit('/components/slider')
    const budget = page.getByRole('slider', { name: 'Monthly budget' })
    await press(page.getByRole('button', { name: 'Save budget' }))
    await expect(page.getByText('The budget must be at least $50.', { exact: true })).toBeVisible()
    await expect(budget).toHaveAttribute('aria-invalid', 'true')
    await expect(budget).toBeFocused()
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight')
    await expect(page.getByText('The budget must be at least $50.', { exact: true })).toBeHidden()
    await press(page.getByRole('button', { name: 'Save budget' }))
    await expect(page.getByTestId('budget')).toHaveText('$50')
  })

  test('a popover stays open while its slider is used', async ({ visit, hasTouch }) => {
    const page = await visit('/components/slider')
    const trigger = page.getByRole('button', { name: 'Display' })
    await trigger.click()
    const popover = page.getByRole('dialog', { name: 'Display' })
    await expect(popover).toBeVisible()

    const brightness = popover.getByRole('slider', { name: 'Brightness' })
    await brightness.focus()
    await page.keyboard.press('ArrowLeft')
    await expect(page.getByTestId('brightness')).toHaveText('79')

    if (!hasTouch) {
      const thumb = popover.locator('.slider-thumb').first()
      const box = (await thumb.boundingBox())!
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
      await page.mouse.down()
      await page.mouse.move(box.x + 300, box.y + 120, { steps: 8 })
      await page.mouse.up()
      await expect(page.getByTestId('brightness')).toHaveText('100')
      await expect(popover).toBeVisible()
    }

    await brightness.focus()
    await page.keyboard.press('Escape')
    await expect(popover).toBeHidden()
    if (!hasTouch) await expect(trigger).toBeFocused()
  })

  test('examples show the CSS they use', async ({ visit, press }) => {
    const page = await visit('/components/slider')
    const example = page.locator('section.example', { has: page.locator('#steps') })
    await press(example.getByRole('tab', { name: 'CSS' }))
    const css = example.getByRole('tabpanel')
    await expect(css).toContainText('.slider-mark {')
    await expect(css).not.toContainText('.slider-popup')
  })
})
