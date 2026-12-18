import type { Locator, Page } from '@playwright/test'
import { center, expect, section, settled, test, touchDrag } from './fixtures'

async function swipe(
  page: Page,
  target: Locator,
  delta: { x: number; y: number },
  mobile: boolean,
  offset = { x: 0, y: 0 },
) {
  const { x, y } = await center(target)
  const from = { x: x + offset.x, y: y + offset.y }
  const size = page.viewportSize()!
  const to = {
    x: Math.min(Math.max(from.x + delta.x, 2), size.width - 2),
    y: Math.min(Math.max(from.y + delta.y, 2), size.height - 2),
  }
  if (mobile) {
    await touchDrag(page, from, to)
    return
  }
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(to.x, to.y, { steps: 12 })
  await page.mouse.up()
}

test.describe('Drawer', () => {
  test('bottom sheet opens and closes with the close button and Escape', async ({
    demo,
    press,
  }) => {
    const page = await demo('drawer')
    const s = section(page, 'Bottom sheet')
    const trigger = s.locator('button', { hasText: 'Open drawer' })
    await press(trigger)
    const drawer = page.getByRole('dialog', { name: 'Notifications' })
    await expect(drawer).toBeVisible()
    await expect(page.locator('.indent')).toHaveAttribute('data-active', '')
    await press(drawer.getByRole('button', { name: 'Close' }).last())
    await expect(drawer).toBeHidden()
    await expect(s.getByText('Last change: close: close-press')).toBeVisible()

    await press(trigger)
    await expect(drawer).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(drawer).toBeHidden()
    await expect(s.getByText('Last change: close: escape-key')).toBeVisible()
  })

  test('nested drawer stacks on the parent and closes first', async ({ demo, press }) => {
    const page = await demo('drawer')
    await press(page.getByRole('button', { name: 'Open drawer' }))
    const parent = page.locator('[role="dialog"]').filter({ hasText: 'Notifications' })
    await expect(parent).toBeVisible()
    await press(parent.locator('button', { hasText: 'Open nested' }))
    const nested = page.getByRole('dialog', { name: 'Nested drawer' })
    await expect(nested).toBeVisible()
    await expect(parent).toHaveAttribute('data-nested-drawer-open', '')
    await page.keyboard.press('Escape')
    await expect(nested).toBeHidden()
    await expect(parent).toBeVisible()
    await expect(parent).not.toHaveAttribute('data-nested-drawer-open', '')
    await press(parent.locator('button', { hasText: 'Open nested' }))
    await press(nested.getByRole('button', { name: 'Close' }))
    await expect(nested).toBeHidden()
    await expect(parent).toBeVisible()
  })

  test('swiping the sheet down dismisses it', async ({ demo, press, mobile }) => {
    const page = await demo('drawer')
    const s = section(page, 'Bottom sheet')
    await press(s.locator('button', { hasText: 'Open drawer' }))
    const drawer = page.getByRole('dialog', { name: 'Notifications' })
    await expect(drawer).toBeVisible()
    await settled(drawer)
    const handle = drawer.locator('.handle')
    await swipe(page, handle, { x: 0, y: 260 }, mobile)
    await expect(drawer).toBeHidden()
    await expect(s.getByText('Last change: close: swipe')).toBeVisible()
  })

  test('a short swipe springs back and keeps the drawer open', async ({ demo, press, mobile }) => {
    const page = await demo('drawer')
    await press(page.getByRole('button', { name: 'Open drawer' }))
    const drawer = page.getByRole('dialog', { name: 'Notifications' })
    await expect(drawer).toBeVisible()
    await settled(drawer)
    const { x, y } = await center(drawer.locator('.handle'))
    if (mobile) {
      await touchDrag(page, { x, y }, { x, y: y + 30 }, { steps: 30 })
    } else {
      // Paced like touchDrag: back-to-back moves can be coalesced into a fling-speed gesture.
      await page.mouse.move(x, y)
      await page.mouse.down()
      for (let step = 1; step <= 30; step++) {
        await page.mouse.move(x, y + step)
        await page.waitForTimeout(16)
      }
      await page.mouse.up()
    }
    await page.waitForTimeout(400)
    await expect(drawer).toBeVisible()
    await expect(drawer).not.toHaveAttribute('data-swiping')
  })

  test('snap points expand on an upward swipe', async ({ demo, press, mobile }) => {
    const page = await demo('drawer')
    await press(page.getByRole('button', { name: 'Open with snap points' }))
    const drawer = page.getByRole('dialog', { name: /Snap point/ })
    await expect(drawer).toBeVisible()
    await expect(drawer).toHaveAccessibleName('Snap point: 0.4')
    await settled(drawer)
    await swipe(page, drawer.locator('.handle'), { x: 0, y: -300 }, mobile)
    await expect(drawer).toHaveAccessibleName('Snap point: 1')
    await settled(drawer)
    await swipe(page, drawer.locator('.handle'), { x: 0, y: 200 }, mobile)
    await expect(drawer).toHaveAccessibleName('Snap point: 0.4')
    await settled(drawer)
    await swipe(page, drawer.locator('.handle'), { x: 0, y: 400 }, mobile)
    await expect(drawer).toBeHidden()
  })

  test('side drawer swipes right to dismiss', async ({ demo, press, mobile }) => {
    const page = await demo('drawer')
    await press(page.getByRole('button', { name: 'Open side drawer' }))
    const drawer = page.getByRole('dialog', { name: 'Settings' })
    await expect(drawer).toBeVisible()
    await settled(drawer)
    await swipe(page, drawer.getByRole('heading', { name: 'Settings' }), { x: 240, y: 0 }, mobile)
    await expect(drawer).toBeHidden()
  })

  test('detached triggers and handle pass a payload', async ({ demo, press }) => {
    const page = await demo('drawer')
    const s = section(page, 'Detached triggers')
    await press(s.getByRole('button', { name: 'Archive' }))
    const drawer = page.getByRole('dialog', { name: 'Archive' })
    await expect(drawer).toBeVisible()
    await press(drawer.getByRole('button', { name: 'Close' }))
    await expect(drawer).toBeHidden()
    await press(s.getByRole('button', { name: "handle.openWithPayload('Drafts')" }))
    await expect(page.getByRole('dialog', { name: 'Drafts' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
  })

  test('form drawer: typing in the input and sending closes the drawer', async ({
    demo,
    press,
  }) => {
    const page = await demo('drawer')
    const s = section(page, 'Form with the virtual keyboard')
    await press(s.getByRole('button', { name: 'Open form drawer' }))
    const drawer = page.getByRole('dialog', { name: 'Reply' })
    await expect(drawer).toBeVisible()
    const input = drawer.getByTestId('drawer-message')
    await press(input)
    await expect(input).toBeFocused()
    await input.pressSequentially('On my way')
    await expect(input).toHaveValue('On my way')
    await press(drawer.getByRole('button', { name: 'Send' }))
    await expect(drawer).toBeHidden()
    await expect(s.getByText('Sent: On my way')).toBeVisible()
  })

  test('virtual keyboard: tapping the input focuses it and the drawer lifts above the keyboard', async ({
    demo,
    mobile,
  }) => {
    test.skip(!mobile, 'touch and software keyboard only')
    const page = await demo('drawer')
    const s = section(page, 'Form with the virtual keyboard')
    await s.getByRole('button', { name: 'Open form drawer' }).tap()
    const drawer = page.getByRole('dialog', { name: 'Reply' })
    await expect(drawer).toBeVisible()
    await settled(drawer)
    await expect(drawer).toBeFocused()

    const input = drawer.getByTestId('drawer-message')
    await input.tap()
    await expect(input).toBeFocused()

    const keyboardHeight = 300
    await page.evaluate((height) => {
      const viewport = window.visualViewport!
      Object.defineProperty(viewport, 'height', {
        configurable: true,
        get: () => window.innerHeight - height,
      })
      viewport.dispatchEvent(new Event('resize'))
    }, keyboardHeight)
    await expect(s.getByTestId('keyboard-inset')).toHaveText(`Keyboard inset: ${keyboardHeight}px`)
    await expect(page.locator('.keyboard-viewport')).toHaveCSS(
      '--drawer-keyboard-inset',
      `${keyboardHeight}px`,
    )
    const box = (await drawer.boundingBox())!
    const viewportHeight = await page.evaluate(() => window.innerHeight)
    expect(box.y + box.height).toBeLessThanOrEqual(viewportHeight - keyboardHeight + 1)

    const { x, y } = await center(input)
    await touchDrag(page, { x, y }, { x, y: y + 200 })
    await page.waitForTimeout(400)
    await expect(drawer).toBeVisible()

    await input.pressSequentially('hi')
    await expect(input).toHaveValue('hi')

    await page.evaluate(() => {
      const viewport = window.visualViewport!
      delete (viewport as unknown as Record<string, unknown>).height
      viewport.dispatchEvent(new Event('resize'))
    })
    await expect(s.getByTestId('keyboard-inset')).toHaveText('Keyboard inset: 0px')

    await drawer.getByRole('button', { name: 'Send' }).tap()
    await expect(drawer).toBeHidden()
    await expect(s.getByText('Sent: hi')).toBeVisible()
  })
})
