import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, test } from './fixtures'

const slugs = readdirSync(fileURLToPath(new URL('../playground/demos', import.meta.url)))
  .filter((file) => file.endsWith('Demo.vue'))
  .map((file) =>
    file
      .replace(/Demo\.vue$/, '')
      .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
      .toLowerCase(),
  )

for (const slug of slugs) {
  test(`#${slug} renders without errors`, async ({ demo, page }) => {
    await demo(slug)
    await expect(page.locator('main h2')).toBeVisible()
  })
}

test('every demo has a dedicated spec', () => {
  const specs = new Set(
    readdirSync(fileURLToPath(new URL('.', import.meta.url))).filter((f) => f.endsWith('.spec.ts')),
  )
  const missing = slugs.filter((slug) => !specs.has(`${slug}.spec.ts`))
  expect(missing).toEqual([])
})
