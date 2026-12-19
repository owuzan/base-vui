import { expect, test } from '../fixtures'

test.describe('Composition guide', () => {
  test('server HTML has the guide and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/guides/composition')).text()
    expect(html).toContain('<h1 class="doc-title">Composition</h1>')
    expect(html).toContain('Portals and transitions')
    expect(html).toContain('class="shiki')
    expect(html).not.toContain('role="dialog"')
    expect(html).not.toContain('role="tooltip"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('one button is the tooltip trigger and the dialog trigger', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/guides/composition')
    // The modal dialog hides the page, trigger included, from assistive technology.
    const share = page.getByRole('button', { name: 'Share', exact: true, includeHidden: true })
    await expect(share).toHaveCount(1)
    await expect(share).toHaveAttribute('aria-haspopup', 'dialog')

    if (!hasTouch) {
      await share.hover()
      await expect(page.getByRole('tooltip')).toHaveText('Share')
    }

    await press(share)
    const dialog = page.getByRole('dialog', { name: 'Share document' })
    await expect(dialog).toBeVisible()
    await expect(share).toHaveAttribute('data-popup-open', '')
    await press(dialog.getByRole('button', { name: 'Copy link' }))
    await expect(dialog).toHaveCount(0)
    await expect(page.getByTestId('composition-shared')).toHaveText('1')
    if (!hasTouch) await expect(share).toBeFocused()
  })

  test('the sidebar links to the guide', async ({ visit, isMobile }) => {
    test.skip(isMobile, 'the sidebar is in a drawer on small screens')
    const page = await visit('/guides/installation')
    const link = page.getByRole('link', { name: 'Composition', exact: true }).first()
    await expect(link).toHaveAttribute('href', '/guides/composition')
  })
})
