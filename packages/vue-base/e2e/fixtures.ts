import { test as base, expect, type Locator, type Page } from '@playwright/test'

export { expect }
export type { Locator, Page }

interface Fixtures {
  errors: string[]
  mobile: boolean
  demo: (slug: string) => Promise<Page>
  press: (locator: Locator) => Promise<void>
}

export const test = base.extend<Fixtures>({
  errors: async ({ page }, use) => {
    const errors: string[] = []
    page.on('console', (message) => {
      const type = message.type()
      if (type === 'error' || (type === 'warning' && message.text().includes('[Vue warn]'))) {
        errors.push(`console.${type}: ${message.text()}`)
      }
    })
    page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
    await use(errors)
    expect(errors, 'console errors or page errors').toEqual([])
  },
  mobile: async ({ hasTouch }, use) => {
    await use(hasTouch)
  },
  demo: async ({ page, errors }, use) => {
    void errors
    await use(async (slug: string) => {
      await page.goto(`/#${slug}`)
      await expect(page.locator(`.layout > .nav a[href="#${slug}"]`)).toHaveAttribute(
        'aria-current',
        'page',
      )
      await expect(page.locator('main .demo-section').first()).toBeVisible()
      return page
    })
  },
  press: async ({ mobile }, use) => {
    await use(async (locator: Locator) => {
      if (mobile) await locator.tap()
      else await locator.click()
    })
  },
})

export function section(page: Page, heading: string | RegExp) {
  const hasText =
    typeof heading === 'string'
      ? new RegExp(`^\\s*${heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`)
      : heading
  return page.locator('main .demo-section').filter({
    has: page.locator('xpath=./h3', { hasText }),
  })
}

export async function touchDrag(
  page: Page,
  from: { x: number; y: number },
  to: { x: number; y: number },
  options: { steps?: number; release?: boolean } = {},
) {
  await page.evaluate(
    async ({ from, to, steps, release }) => {
      const target = document.elementFromPoint(from.x, from.y)
      if (!target) throw new Error('no element at drag start')
      const pointerTypes = { start: 'pointerdown', move: 'pointermove', end: 'pointerup' } as const
      const touchTypes = { start: 'touchstart', move: 'touchmove', end: 'touchend' } as const
      const fire = (phase: 'start' | 'move' | 'end', x: number, y: number) => {
        const init = { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y }
        target.dispatchEvent(
          new PointerEvent(pointerTypes[phase], {
            ...init,
            pointerId: 7,
            pointerType: 'touch',
            isPrimary: true,
            button: phase === 'move' ? -1 : 0,
            buttons: phase === 'end' ? 0 : 1,
          }),
        )
        const touch = { identifier: 7, target, clientX: x, clientY: y, pageX: x, pageY: y }
        const active = phase === 'end' ? [] : [touch]
        const event = new Event(touchTypes[phase], {
          bubbles: true,
          cancelable: true,
          composed: true,
        })
        Object.defineProperties(event, {
          touches: { value: active },
          targetTouches: { value: active },
          changedTouches: { value: [touch] },
        })
        target.dispatchEvent(event)
      }
      const frame = () => new Promise((resolve) => setTimeout(resolve, 16))
      fire('start', from.x, from.y)
      await frame()
      for (let i = 1; i <= steps; i++) {
        fire('move', from.x + ((to.x - from.x) * i) / steps, from.y + ((to.y - from.y) * i) / steps)
        await frame()
      }
      if (release) fire('end', to.x, to.y)
      await frame()
    },
    { from, to, steps: options.steps ?? 10, release: options.release ?? true },
  )
}

export async function center(locator: Locator) {
  const box = await locator.boundingBox()
  if (!box) throw new Error('element has no box')
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, box }
}

export async function longPress(page: Page, point: { x: number; y: number }, ms = 700) {
  await page.evaluate(
    async ({ point, ms }) => {
      const target = document.elementFromPoint(point.x, point.y)
      if (!target) throw new Error('no element at long press point')
      const touch = {
        identifier: 3,
        target,
        clientX: point.x,
        clientY: point.y,
        pageX: point.x,
        pageY: point.y,
      }
      const fire = (type: string, touches: unknown[]) => {
        const event = new Event(type, { bubbles: true, cancelable: true, composed: true })
        Object.defineProperties(event, {
          touches: { value: touches },
          targetTouches: { value: touches },
          changedTouches: { value: [touch] },
        })
        target.dispatchEvent(event)
      }
      fire('touchstart', [touch])
      await new Promise((resolve) => setTimeout(resolve, ms))
      fire('touchend', [])
    },
    { point, ms },
  )
}

export async function settled(locator: Locator) {
  await expect(locator).not.toHaveAttribute('data-starting-style')
  await locator.evaluate((el) =>
    Promise.all(el.getAnimations({ subtree: true }).map((animation) => animation.finished)),
  )
}
