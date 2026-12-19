import { expect, test } from '../fixtures'

test.describe('useRender page', () => {
  test('server HTML has the page content and rendered demos', async ({ request }) => {
    const html = await (await request.get('/utilities/use-render')).text()
    expect(html).toContain('<h1 class="doc-title">useRender</h1>')
    expect(html).toContain('id="api-parameters"')
    expect(html).toContain('id="api-return-value"')
    expect(html).toContain('class="shiki')
    expect(html).toContain('Count 0')
    expect(html).toMatch(/<strong[^>]*class="use-render-text"/)
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('state becomes data attributes and slot props', async ({ visit, press }) => {
    const page = await visit('/utilities/use-render')
    const counter = page.getByRole('button', { name: /^Count \d+/ }).first()
    await expect(counter).not.toHaveAttribute('data-odd')
    await press(counter)
    await expect(counter).toHaveText(/Count 1\s*Odd/)
    await expect(counter).toHaveAttribute('data-odd', '')
    await expect(counter).toHaveAttribute('data-count', '1')
    await press(counter)
    await expect(counter).not.toHaveAttribute('data-odd')
  })

  test('a render function receives props, state and slot content', async ({ visit, press }) => {
    const page = await visit('/utilities/use-render')
    const example = page.locator('section.example', { has: page.locator('#render-function') })
    const button = example.getByRole('button', { name: /^Votes/ })
    await expect(button).toHaveAttribute('type', 'button')
    await expect(button).toHaveClass(/use-render-counter/)
    await press(button)
    await expect(button).toHaveText(/Votes 1/)
    await expect(button).toHaveAttribute('data-odd', '')
  })

  test('as, render and as-child change the element', async ({ visit }) => {
    const page = await visit('/utilities/use-render')
    const example = page.locator('section.example', { has: page.locator('#changing-the-element') })
    const preview = example.locator('.example-preview')
    await expect(preview.locator('p.use-render-text')).toHaveText(/default element/)
    await expect(preview.locator('strong.use-render-text')).toHaveText(/set with as/)
    await expect(preview.locator('em.use-render-text')).toHaveText(/passed to render/)
    await expect(preview.locator('a.use-render-text')).toHaveAttribute(
      'href',
      '#changing-the-element',
    )
  })

  test('merged handlers both run', async ({ visit, press }) => {
    const page = await visit('/utilities/use-render')
    const like = page.getByRole('button', { name: 'Like', exact: true })
    await expect(like).toHaveAttribute('aria-pressed', 'false')
    await press(like)
    await expect(page.getByRole('button', { name: 'Liked' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(page.getByTestId('like-clicks')).toHaveText('1')
    await press(page.getByRole('button', { name: 'Liked' }))
    await expect(page.getByRole('button', { name: 'Like', exact: true })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    await expect(page.getByTestId('like-clicks')).toHaveText('2')
  })

  test('internal and template refs reach the same textarea', async ({ visit, press }) => {
    const page = await visit('/utilities/use-render')
    const notes = page.getByRole('textbox', { name: 'Release notes' })
    await press(page.getByRole('button', { name: 'Focus notes' }))
    await expect(notes).toBeFocused()
    const before = (await notes.boundingBox())!.height
    await page.keyboard.type('Fixed\nAdded\nRemoved\nChanged')
    await expect(page.getByTestId('note-length')).toHaveText('27')
    await expect.poll(async () => (await notes.boundingBox())!.height).toBeGreaterThan(before)
  })
})
