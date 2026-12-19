import { site } from '../app/site'
import { expect, test } from './fixtures'
import { docPages } from './pages'

const siteUrl = (process.env.NUXT_PUBLIC_SITE_URL || site.url).replace(/\/+$/, '')
// `/components` is a list of cards, not a doc page with an article.
const markdownPages = docPages.filter((path) => path !== '/components')
const local = (url: string) => url.replace(siteUrl, '')

test.describe('Markdown for LLMs', () => {
  test('llms.txt links a reachable Markdown copy of every doc page', async ({ request }) => {
    const response = await request.get('/llms.txt')
    expect(response.headers()['content-type']).toContain('text/plain')
    const index = await response.text()
    expect(index.startsWith(`# ${site.name}\n\n> `)).toBe(true)
    for (const section of ['Overview', 'Guides', 'Components', 'Utilities']) {
      expect(index).toContain(`\n## ${section}\n`)
    }
    const links = [...index.matchAll(/^- \[[^\]]+\]\(([^)]+\.md)\): \S/gm)].map((m) => m[1]!)
    expect(links.map((url) => local(url).replace(/\.md$/, '')).sort()).toEqual(markdownPages)
    for (const url of links) {
      expect(url.startsWith(`${siteUrl}/`), url).toBe(true)
      const page = await request.get(local(url))
      expect(page.status(), url).toBe(200)
      expect(await page.text(), url).toMatch(/^# \S/)
    }
    const full = await (await request.get('/llms-full.txt')).text()
    expect(full).toContain('# Select\n')
    expect(full).toContain('# Installation\n')
  })

  test('a component page has prose, examples with code and its API tables', async ({ request }) => {
    const response = await request.get('/components/select.md')
    expect(response.headers()['content-type']).toContain('text/markdown')
    const md = await response.text()
    expect(md).toMatch(/^# Select\n\nChoose one or more values/)
    expect(md).toContain('\n## Installation\n')
    expect(md).toContain('\n### Multiple selection\n\nWith `multiple`, the model is an array')
    expect(md).toContain('```vue\n<script setup lang="ts">')
    expect(md).toContain('```sh\npnpm add base-vui-core\n```')
    expect(md).toContain('\n## API reference\n')
    expect(md).toContain('| Prop | Type | Default | Description |')
    expect(md).toMatch(/\| `multiple` \| `boolean` \| `false` \| .+ \|/)
    expect(md).toContain('| Event | Payload | Description |')
    expect(md).toMatch(/\| Data attributes \| `data-open`, `data-closed`/)
    expect(md).toMatch(/\| CSS variables \| `--available-width`/)
    expect(md).toContain('\n## Differences from Base UI\n')
    // Live previews, tabs, buttons and the table of contents stay out.
    expect(md).not.toMatch(/Copy page|On this page|\bTemplate\b\n|<svg/)
  })

  test('Copy page puts the Markdown on the clipboard', async ({ visit, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'Clipboard permissions can only be granted in Chromium')
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    const page = await visit('/components/select')
    const button = page.getByRole('button', { name: 'Copy page' })
    await button.click()
    await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible()
    await expect(page.getByRole('status').filter({ hasText: 'Page copied' })).toHaveCount(1)
    const clipboard = await page.evaluate(() => navigator.clipboard.readText())
    expect(clipboard).toBe(await (await page.request.get('/components/select.md')).text())
  })

  test('the page actions menu links the Markdown copy', async ({ visit, press }) => {
    const page = await visit('/guides/styling')
    await press(page.getByRole('button', { name: 'More page actions' }))
    const view = page.getByRole('menuitem', { name: 'View as Markdown' })
    await expect(view).toHaveAttribute('href', '/guides/styling.md')
    await expect(page.getByRole('menuitem', { name: 'Open in Claude' })).toHaveAttribute(
      'href',
      /^https:\/\/claude\.ai\/new\?q=.+styling\.md/,
    )
  })
})

test.describe('Differences from Base UI', () => {
  test('renders on component pages with a toc entry and links', async ({ visit }) => {
    const page = await visit('/components/select')
    const section = page.locator('section', {
      has: page.getByRole('heading', { level: 2, name: 'Differences from Base UI' }),
    })
    await expect(section).toContainText('The API matches Base UI')
    await expect(
      section.getByRole('link', { name: 'Base UI Select documentation' }),
    ).toHaveAttribute('href', `${site.baseUiDocs}/select`)
    await expect(section.getByRole('link', { name: /parity status/ })).toHaveAttribute(
      'href',
      '/overview/parity',
    )
    await expect(section.getByRole('cell', { name: 'as-child' })).toHaveCount(1)
    // The table of contents is hidden on small screens, so it is found by its link.
    await expect(page.locator('.toc a').last()).toHaveAttribute('href', '#base-ui-differences')
  })

  test('lists the N/A rows of the parity notes', async ({ visit }) => {
    const page = await visit('/components/menu')
    const section = page.locator('section.doc-parity')
    await expect(section.getByRole('listitem')).toHaveCount(3)
    await expect(section).toContainText('SubmenuRoot detached triggers')
    await expect(section).toContainText('Not supported by Base UI.')
  })

  test('is not on guides', async ({ visit }) => {
    const page = await visit('/guides/styling')
    await expect(page.locator('#base-ui-differences')).toHaveCount(0)
  })
})
