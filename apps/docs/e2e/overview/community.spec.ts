import { site } from '../../app/site'
import { expect, test } from '../fixtures'

test.describe('Community page', () => {
  test('links to issues, private security reports and the conventions', async ({ visit }) => {
    const page = await visit('/overview/community')
    await expect(page.getByRole('heading', { level: 1, name: 'Community' })).toBeVisible()
    const article = page.locator('article')
    await expect(article.getByRole('link', { name: 'GitHub issue' })).toHaveAttribute(
      'href',
      `${site.github}/issues`,
    )
    await expect(article.getByRole('link', { name: 'Security tab' })).toHaveAttribute(
      'href',
      `${site.github}/security`,
    )
    await expect(article.getByRole('link', { name: 'CONVENTIONS.md' })).toHaveAttribute(
      'href',
      `${site.github}/blob/main/CONVENTIONS.md`,
    )
    for (const command of ['pnpm install', 'pnpm build', 'pnpm test', 'pnpm docs:dev']) {
      await expect(article.locator('pre').getByText(command, { exact: true })).toHaveCount(1)
    }
  })
})
