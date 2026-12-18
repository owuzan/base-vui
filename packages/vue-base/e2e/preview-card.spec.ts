import { expect, section, test } from './fixtures'

test.describe('PreviewCard', () => {
  test('hovering a link opens its card and leaving closes it', async ({ demo, mobile }) => {
    test.skip(mobile, 'preview cards open on hover or keyboard focus')
    const page = await demo('preview-card')
    const s = section(page, 'Basic')
    await s.getByRole('link', { name: 'Vue' }).hover()
    const card = page.getByText('The progressive JavaScript framework.')
    await expect(card).toBeVisible()
    await page.getByRole('link', { name: 'Read the guide' }).hover()
    await page.waitForTimeout(300)
    await expect(card).toBeVisible()
    await page.mouse.move(1200, 700, { steps: 5 })
    await expect(card).toBeHidden()

    await s.getByRole('link', { name: 'Base UI' }).hover()
    await expect(page.getByText('Unstyled components')).toBeVisible()
    await page.mouse.move(1200, 700, { steps: 5 })
    await expect(page.getByText('Unstyled components')).toBeHidden()
  })

  test('keyboard focus opens the card and Escape closes it', async ({ demo }) => {
    const page = await demo('preview-card')
    const s = section(page, 'Basic')
    const link = s.getByRole('link', { name: 'Vue' })
    await page.keyboard.press('Shift')
    await link.focus()
    const card = page.getByText('The progressive JavaScript framework.')
    await expect(card).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(card).toBeHidden()
  })

  test('detached triggers move one card between links with their payload', async ({
    demo,
    mobile,
  }) => {
    test.skip(mobile, 'preview cards open on hover or keyboard focus')
    const page = await demo('preview-card')
    const s = section(page, 'Detached triggers')
    await s.getByRole('link', { name: 'Vitest' }).hover()
    await expect(page.getByText('A Vite-native testing framework.')).toBeVisible()
    await s.getByRole('link', { name: 'Floating UI' }).hover()
    await expect(page.getByText('Positioning for floating elements.')).toBeVisible()
    await expect(page.getByText('A Vite-native testing framework.')).toBeHidden()
    await s.getByRole('link', { name: /long link that wraps/ }).hover()
    await expect(page.getByText('Anchors to the hovered line.')).toBeVisible()
    await page.mouse.move(1200, 700, { steps: 5 })
    await expect(page.getByText('Anchors to the hovered line.')).toBeHidden()
  })
})
