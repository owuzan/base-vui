import { expect, test, example } from '../fixtures'

const NONCE = 'r4Nd0m-PeR-ReQuEsT'

test.describe('CSP Provider page', () => {
  test('server HTML has the page content, the nonced script and no portaled popups', async ({
    request,
  }) => {
    const html = await (await request.get('/utilities/csp-provider')).text()
    expect(html).toContain('<h1 class="doc-title">CSP Provider</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).toContain(`<script nonce="${NONCE}">`)
    expect(html).not.toContain('role="listbox"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('the password field stylesheet carries the nonce', async ({ visit, press }) => {
    const page = await visit('/utilities/csp-provider')
    const input = page.getByLabel('Confirm with your password')
    await expect(input).toHaveClass(/base-ui-hide-native-reveal/)
    const style = page.locator('style#base-ui-hide-native-reveal')
    await expect(style).toHaveCount(1)
    expect(await style.evaluate((el: HTMLStyleElement) => el.nonce)).toBe(NONCE)

    await input.fill('hunter22')
    await press(page.getByRole('button', { name: 'Show password' }))
    await expect(input).toHaveAttribute('type', 'text')
  })

  test('the tab indicator follows the selected tab after hydration', async ({ visit, press }) => {
    const page = await visit('/utilities/csp-provider')
    const demo = example(page, 'inline-scripts')
    await expect(demo.getByText('$120', { exact: true })).toBeVisible()
    await press(demo.getByRole('tab', { name: 'Monthly' }))
    await expect(demo.getByRole('tab', { name: 'Monthly' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(demo.getByText('$12', { exact: true })).toBeVisible()
  })

  test('the select works without injecting its style element', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/utilities/csp-provider')
    await press(page.getByRole('combobox', { name: 'Time zone' }))
    const listbox = page.getByRole('listbox')
    await expect(listbox).toBeVisible()
    // Touch input uses anchored positioning, where the list keeps its native scrollbar.
    if (!hasTouch) await expect(listbox).toHaveClass(/base-ui-disable-scrollbar/)
    await press(page.getByRole('option', { name: 'Tokyo (UTC+9)' }))
    await expect(listbox).toBeHidden()
    await expect(page.getByTestId('csp-timezone')).toHaveText('Tokyo (UTC+9)')
    await expect(page.locator('style#base-ui-disable-scrollbar')).toHaveCount(0)
  })
})
