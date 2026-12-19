import { expect, test } from '../fixtures'

test.describe('mergeProps page', () => {
  test('server HTML has the page content', async ({ request }) => {
    const html = await (await request.get('/utilities/merge-props')).text()
    expect(html).toContain('<h1 class="doc-title">mergeProps</h1>')
    expect(html).toContain('API reference')
    for (const id of ['api-merge-props', 'api-merge-props-n', 'api-make-event-preventable']) {
      expect(html).toContain(`id="${id}"`)
    }
    expect(html).toContain('class="shiki')
    expect(html).toContain('aria-pressed="true"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('a locked toggle prevents its internal handler', async ({ visit, press }) => {
    const page = await visit('/utilities/merge-props')
    const favorite = page.getByRole('button', { name: 'Favorite' })
    await expect(favorite).toHaveAttribute('aria-pressed', 'true')
    await press(favorite)
    await expect(favorite).toHaveAttribute('aria-pressed', 'true')

    await press(page.getByRole('button', { name: 'Unlock' }))
    await expect(page.getByTestId('favorite-lock')).toHaveText('(unlocked)')
    await press(favorite)
    await expect(favorite).toHaveAttribute('aria-pressed', 'false')
    await expect(favorite).not.toHaveAttribute('data-pressed')
  })

  test('handlers run right to left and can be prevented', async ({ visit, press }) => {
    const page = await visit('/utilities/merge-props')
    const example = page.locator('section.example', { has: page.locator('#handler-order') })
    const log = example.getByTestId('handler-log')
    await press(example.getByRole('button', { name: 'Run handlers' }))
    await expect(log).toHaveText('user → wrapper → component')

    await press(example.getByRole('switch', { name: 'Call preventBaseUIHandler()' }))
    await press(example.getByRole('button', { name: 'Run handlers' }))
    await expect(log).toHaveText('user')
  })

  test('a function argument wraps the merged handler', async ({ visit, press }) => {
    const page = await visit('/utilities/merge-props')
    const save = page.getByRole('button', { name: 'Save draft' })
    await press(save)
    await press(save)
    await expect(page.getByTestId('saves')).toHaveText('2')
    await expect(page.getByTestId('tracked')).toHaveText('2')
  })

  test('a caller listener keeps pinned tags', async ({ visit, press }) => {
    const page = await visit('/utilities/merge-props')
    const count = page.getByTestId('tag-count')
    await press(page.getByRole('button', { name: 'Remove frontend' }))
    await expect(count).toHaveText('3')
    await expect(page.getByRole('button', { name: 'Remove frontend' })).toHaveCount(0)

    await press(page.getByRole('button', { name: 'production (pinned)' }))
    await expect(count).toHaveText('3')

    await page.getByRole('button', { name: 'Remove billing' }).focus()
    await page.keyboard.press('Enter')
    await expect(count).toHaveText('2')
    await press(page.getByRole('button', { name: 'Reset tags' }))
    await expect(count).toHaveText('4')
  })
})
