import { test as base, expect, type Locator, type Page } from '@playwright/test'

export { expect }

/**
 * The live preview of the example whose heading has `id`, or of the first example (the hero).
 * The Template tab repeats the demo's text, so scope queries to the preview.
 */
export function example(page: Page, id?: string) {
  return exampleSection(page, id).locator('.example-preview')
}

/** The whole example: heading, caption, preview and the Template and CSS tabs. */
export function exampleSection(page: Page, id?: string) {
  return id
    ? page.locator('section.example', { has: page.locator(`#${id}`) })
    : page.locator('section.example').first()
}

/**
 * `visit(path)` opens a prerendered page, waits for hydration and fails the test on any console
 * error, Vue warning or page error. `press` taps on touch projects and clicks elsewhere.
 * `dismissToast(toast)` presses the close button of the toast that contains `toast`: like in
 * Base UI, Toast.Close is aria-hidden until the stack is expanded, so it hovers or taps first.
 */
export const test = base.extend<{
  visit: (path: string) => Promise<Page>
  press: (l: Locator) => Promise<void>
  dismissToast: (toast: Locator) => Promise<void>
}>({
  visit: async ({ page }, use) => {
    const errors: string[] = []
    let leaving = false
    page.on('console', (message) => {
      // Leaving a page cancels its payload prefetches, which Nuxt logs as NUXT_E7002 errors.
      if (leaving && message.text().includes('NUXT_E7002')) return
      if (message.type() === 'error' || message.text().includes('[Vue warn]')) {
        errors.push(`console.${message.type()}: ${message.text()}`)
      }
    })
    page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
    await use(async (path) => {
      leaving = page.url() !== 'about:blank'
      await page.goto(path)
      await expect(page.locator('html[data-hydrated]')).toHaveCount(1)
      leaving = false
      return page
    })
    expect(errors, 'console errors, Vue warnings or page errors').toEqual([])
  },
  press: async ({ hasTouch }, use) => {
    await use((locator) => (hasTouch ? locator.tap() : locator.click()))
  },
  dismissToast: async ({ hasTouch }, use) => {
    await use(async (toast) => {
      await (hasTouch ? toast.tap() : toast.hover())
      const root = toast.locator(
        'xpath=ancestor-or-self::*[@role="dialog" or @role="alertdialog"][1]',
      )
      const close = root.getByRole('button', { name: /^(Dismiss|Close)/ })
      await (hasTouch ? close.tap() : close.click())
    })
  },
})
