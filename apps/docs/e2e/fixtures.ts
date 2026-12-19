import { test as base, expect, type Locator, type Page } from '@playwright/test'

export { expect }

/**
 * `visit(path)` opens a prerendered page, waits for hydration and fails the test on any console
 * error, Vue warning or page error. `press` taps on touch projects and clicks elsewhere.
 */
export const test = base.extend<{
  visit: (path: string) => Promise<Page>
  press: (l: Locator) => Promise<void>
}>({
  visit: async ({ page }, use) => {
    const errors: string[] = []
    page.on('console', (message) => {
      if (message.type() === 'error' || message.text().includes('[Vue warn]')) {
        errors.push(`console.${message.type()}: ${message.text()}`)
      }
    })
    page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
    await use(async (path) => {
      await page.goto(path)
      await expect(page.locator('html[data-hydrated]')).toHaveCount(1)
      return page
    })
    expect(errors, 'console errors, Vue warnings or page errors').toEqual([])
  },
  press: async ({ hasTouch }, use) => {
    await use((locator) => (hasTouch ? locator.tap() : locator.click()))
  },
})
