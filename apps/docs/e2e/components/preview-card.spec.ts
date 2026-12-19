import type { Page } from '@playwright/test'
import { expect, test } from '../fixtures'

// Preview card popups have no role: they are a visual extra the link already describes.
const card = (page: Page) => page.locator('.preview-card-popup')

test.describe('Preview Card page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/preview-card')).text()
    expect(html).toContain('<h1 class="doc-title">Preview Card</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).toContain('href="https://github.com/vuejs/core"')
    expect(html).not.toContain('<div class="popup preview-card-popup')
    expect(html).not.toContain('role="dialog"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test.describe('pointer and keyboard', () => {
    test.skip(({ hasTouch }) => hasTouch, 'Preview cards open on hover and keyboard focus only')

    test('the hero opens on hover and closes when the pointer leaves', async ({ visit }) => {
      const page = await visit('/components/preview-card')
      const link = page.getByRole('link', { name: 'vuejs/core' })
      const summary = card(page).getByText('The progressive JavaScript framework')
      await link.hover()
      await expect(summary).toBeVisible()
      await expect(link).toHaveAttribute('data-popup-open', '')
      await page.mouse.move(0, 0)
      await expect(summary).toBeHidden()
      await expect(link).not.toHaveAttribute('data-popup-open')
    })

    test('keyboard focus opens the card instantly and Escape closes it', async ({ visit }) => {
      const page = await visit('/components/preview-card')
      const link = page.getByRole('link', { name: 'vuejs/core' })
      await page.getByRole('link', { name: 'View the Base UI documentation' }).focus()
      await page.keyboard.press('Tab')
      await expect(link).toBeFocused()
      const popup = card(page)
      await expect(popup).toBeVisible()
      await expect(popup).toHaveAttribute('data-instant', 'focus')
      await page.keyboard.press('Escape')
      await expect(popup).toBeHidden()
      await expect(link).toBeFocused()
    })

    test('controlled open state and trigger id', async ({ visit }) => {
      const page = await visit('/components/preview-card')
      await page.getByRole('button', { name: 'Preview @linus' }).click()
      await expect(page.getByTestId('mention-open')).toHaveText('open')
      await expect(page.getByTestId('mention-trigger')).toHaveText('mention-linus')
      await expect(card(page).getByText('Release manager · Portland')).toBeVisible()
      await page.getByRole('link', { name: '@ada' }).hover()
      await expect(page.getByTestId('mention-trigger')).toHaveText('mention-ada')
      await expect(card(page).getByText('Engineering lead · London')).toBeVisible()
      await page.mouse.move(0, 0)
      await expect(page.getByTestId('mention-open')).toHaveText('closed')
    })

    test('detached triggers pass their payload', async ({ visit }) => {
      const page = await visit('/components/preview-card')
      const related = page.getByRole('navigation', { name: 'Related components' })
      await related.getByRole('link', { name: 'Popover' }).hover()
      await expect(
        card(page).getByText('An accessible popup anchored to a button, for content and controls.'),
      ).toBeVisible()
      await related.getByRole('link', { name: 'Menu' }).hover()
      await expect(
        card(page).getByText('A list of actions in a popup, opened from a button.'),
      ).toBeVisible()
      await expect(card(page).getByText('/components/menu', { exact: true })).toBeVisible()
    })

    test('the viewport animates content between triggers', async ({ visit }) => {
      const page = await visit('/components/preview-card')
      await page.getByRole('link', { name: 'edge network' }).hover()
      await expect(card(page).getByText('119 points of presence')).toBeVisible()
      await page.getByRole('link', { name: 'cache', exact: true }).hover()
      const meter = page.getByRole('meter', { name: 'Hit rate, last 24 hours' })
      await expect(meter).toHaveAttribute('aria-valuenow', '94')
      await expect(card(page).locator('[data-activation-direction]')).toHaveAttribute(
        'data-activation-direction',
        /right/,
      )
    })

    test('a wrapped link anchors the card to the hovered line', async ({ visit }) => {
      const page = await visit('/components/preview-card')
      const link = page.getByRole('link', { name: /WCAG guidance/ })
      await link.scrollIntoViewIfNeeded()
      const lines = await link.evaluate((el) =>
        [...el.getClientRects()].map((r) => ({ x: r.x, y: r.y, w: r.width, h: r.height })),
      )
      expect(lines.length).toBeGreaterThan(1)
      const last = lines.at(-1)!
      await page.mouse.move(0, 0)
      await page.mouse.move(last.x + last.w / 2, last.y + last.h / 2, { steps: 4 })
      const title = card(page).getByText('Content on Hover or Focus', { exact: true })
      await expect(title).toBeVisible()
      const positioner = page.locator('[data-side]').filter({ has: title }).first()
      const box = (await positioner.boundingBox())!
      expect(Math.abs(box.y - (last.y + last.h + 8))).toBeLessThan(4)
    })

    test('inside a dialog, Escape closes the card before the dialog', async ({ visit }) => {
      const page = await visit('/components/preview-card')
      await page.getByRole('button', { name: 'View deployment' }).click()
      const dialog = page.getByRole('dialog', { name: 'Deployment dpl_8Xk2' })
      await expect(dialog).toBeVisible()
      await dialog.getByRole('link', { name: '@grace' }).hover()
      const role = card(page).getByText('Platform engineer', { exact: true })
      await expect(role).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(role).toBeHidden()
      await expect(dialog).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()
    })
  })
})
