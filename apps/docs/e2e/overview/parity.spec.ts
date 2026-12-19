import { readFileSync, readdirSync } from 'node:fs'
import { expect, test } from '../fixtures'

const library = new URL('../../../../packages/vue-base/', import.meta.url)
const { version } = JSON.parse(readFileSync(new URL('package.json', library), 'utf8')) as {
  version: string
}
const notes = readdirSync(new URL('docs/parity/', library)).filter((file) => file.endsWith('.md'))
// Status column of every table row; the first row of each table is its header.
const statusOf = (file: string) =>
  readFileSync(new URL(`docs/parity/${file}`, library), 'utf8')
    .split('\n')
    .filter((line, index, lines) => line.startsWith('|') && lines[index - 1]?.startsWith('|'))
    .filter((line) => !/^\|[\s|:-]+\|$/.test(line))
    .map((line) =>
      line
        .split(/(?<!\\)\|/)
        .at(-2)!
        .trim(),
    )

test.describe('Base UI parity page', () => {
  test('has a row for every parity note with counts that add up', async ({ visit }) => {
    const page = await visit('/overview/parity')
    await expect(page.getByRole('heading', { level: 1, name: 'Base UI parity' })).toBeVisible()
    const rows = page
      .getByRole('table', { name: 'Base UI parity by component' })
      .locator('tbody tr')
    await expect(rows).toHaveCount(notes.length)

    const select = rows.filter({ has: page.getByRole('link', { name: 'Select', exact: true }) })
    const statuses = statusOf('select.md')
    const cells = await select.locator('td').allTextContents()
    expect(cells.map((cell) => Number(cell.trim()))).toEqual([
      statuses.length,
      statuses.filter((status) => /^done/i.test(status)).length,
      statuses.filter((status) => /^implemented/i.test(status)).length,
      statuses.filter((status) => status.startsWith('N/A')).length,
    ])
    await expect(select.getByRole('link', { name: 'Select', exact: true })).toHaveAttribute(
      'href',
      '/components/select',
    )
  })

  test('lists what does not apply in Vue with the reason', async ({ visit }) => {
    const page = await visit('/overview/parity')
    const dialog = page.locator('.parity-note', {
      has: page.getByRole('heading', { level: 3, name: 'Dialog' }),
    })
    await expect(dialog.getByRole('listitem')).toHaveCount(
      statusOf('dialog.md').filter((status) => status.startsWith('N/A')).length,
    )
    await expect(dialog).toContainText('Vue templates auto-unwrap refs')
  })

  test('shows the release status from the package version', async ({ visit }) => {
    const page = await visit('/overview/parity')
    const release = page.locator('.prose').filter({ hasText: 'Release status' })
    await expect(release.getByText(version, { exact: true })).toBeVisible()
    await expect(release.getByRole('link', { name: 'repository tags' })).toHaveAttribute(
      'href',
      /\/tags$/,
    )
  })

  test('the page does not scroll sideways on narrow screens', async ({ visit }) => {
    const page = await visit('/overview/parity')
    await page.setViewportSize({ width: 390, height: 800 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  })
})
