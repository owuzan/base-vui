import { readFileSync } from 'node:fs'
import { expect, test } from '../fixtures'

const pkg = JSON.parse(
  readFileSync(new URL('../../../../packages/vue-base/package.json', import.meta.url), 'utf8'),
) as { peerDependencies: Record<string, string>; dependencies: Record<string, string> }

test.describe('About page', () => {
  test('requirements and dependencies come from the package manifest', async ({ visit }) => {
    const page = await visit('/overview/about')
    await expect(page.getByRole('heading', { level: 1, name: 'About' })).toBeVisible()
    const article = page.locator('article')
    await expect(article.getByText(`Vue ${pkg.peerDependencies.vue}`)).toBeVisible()
    for (const [name, range] of Object.entries(pkg.dependencies)) {
      const item = article.getByRole('listitem').filter({ hasText: name })
      await expect(item.getByRole('link', { name })).toHaveAttribute(
        'href',
        `https://www.npmjs.com/package/${name}`,
      )
      await expect(item).toContainText(range)
    }
    await expect(article.getByRole('link', { name: 'MIT license' })).toHaveAttribute(
      'href',
      /\/blob\/main\/LICENSE$/,
    )
  })
})
