import type { Page } from '@playwright/test'
import { expect, test } from '../fixtures'

const preview = (page: Page, id: string) =>
  page.locator('section.example', { has: page.locator(`#${id}`) }).locator('.example-preview')

test.describe('Collapsible page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/collapsible')).text()
    expect(html).toContain('<h1 class="doc-title">Collapsible</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).toContain('hidden="until-found"')
    expect(html).toContain('remove any AAAA record')
    expect(html).toContain('AppHeader.vue')
    expect(html).not.toContain('alien-bean-pasta</li>')
    expect(html).not.toContain('role="dialog"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('the hero toggles its panel with the pointer and the keyboard', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/collapsible')
    const trigger = page.getByRole('button', { name: 'Recovery keys' })
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await press(trigger)
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(trigger).toHaveAttribute('data-panel-open', '')
    const panelId = await trigger.getAttribute('aria-controls')
    const panel = page.locator(`#${panelId}`)
    await expect(panel).toContainText('horse-battery-staple')
    if (hasTouch) return
    await trigger.focus()
    await page.keyboard.press('Enter')
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(panel).toHaveCount(0)
    await page.keyboard.press('Space')
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  })

  test('the controlled form opens the section with an invalid field', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/collapsible')
    const readout = page.getByTestId('advanced-open')
    const advanced = page.getByRole('button', { name: 'Advanced settings' })
    await expect(readout).toHaveText('closed')
    await press(advanced)
    await expect(readout).toHaveText('open')
    await page.getByRole('textbox', { name: 'Retention (days)' }).fill('0')
    await press(advanced)
    await expect(readout).toHaveText('closed')

    await page.getByRole('textbox', { name: 'Bucket name' }).fill('product-images')
    await press(page.getByRole('button', { name: 'Create bucket' }))
    await expect(readout).toHaveText('open')
    const retention = page.getByRole('textbox', { name: 'Retention (days)' })
    await expect(preview(page, 'controlled').getByText('Enter 1 to 365 days.')).toBeVisible()
    if (!hasTouch) await expect(retention).toBeFocused()
    await retention.fill('14')
    await press(page.getByRole('button', { name: 'Create bucket' }))
    await expect(page.getByTestId('created-bucket')).toHaveText('product-images')
  })

  test('nested collapsibles keep their own state', async ({ visit, press }) => {
    const page = await visit('/components/collapsible')
    const tree = preview(page, 'nested')
    const src = page.getByRole('button', { name: 'src', exact: true })
    const pages = page.getByRole('button', { name: 'pages', exact: true })
    await expect(tree.getByText('AppHeader.vue')).toBeVisible()
    await press(pages)
    await expect(tree.getByText('settings.vue')).toBeVisible()
    await press(src)
    await expect(src).toHaveAttribute('aria-expanded', 'false')
    await expect(tree.getByText('settings.vue')).toBeHidden()
    await press(src)
    await expect(pages).toHaveAttribute('aria-expanded', 'true')
    await expect(tree.getByText('settings.vue')).toBeVisible()
  })

  test('the sidebar collapses to zero width', async ({ visit, press }) => {
    const page = await visit('/components/collapsible')
    const nav = page.getByRole('navigation', { name: 'Workspace' })
    await expect(nav).toBeVisible()
    await press(page.getByRole('button', { name: 'Hide sidebar' }))
    await expect(nav).toHaveCount(0)
    const show = page.getByRole('button', { name: 'Show sidebar' })
    await expect(show).toHaveAttribute('aria-expanded', 'false')
    await press(show)
    await expect(nav).toBeVisible()
    await expect.poll(() => nav.evaluate((el) => el.getBoundingClientRect().width)).toBe(160)
  })

  test('revealing hidden-until-found text opens its panel', async ({ visit, browserName }) => {
    test.skip(browserName !== 'chromium', 'hidden="until-found" is Chromium only for now')
    const page = await visit('/components/collapsible')
    const trigger = page.getByRole('button', { name: 'Troubleshooting' })
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    // window.find() does not fire beforematch, but fragment navigation into the panel does.
    await page
      .locator('.collapsible-content', { hasText: 'remove any AAAA record' })
      .evaluate((el) => {
        el.id = 'aaaa-record'
        location.hash = 'aaaa-record'
      })
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(
      preview(page, 'hidden-until-found').getByText('remove any AAAA record'),
    ).toBeVisible()
  })

  test('a disabled collapsible cannot be opened', async ({ visit }) => {
    const page = await visit('/components/collapsible')
    const trigger = page.getByRole('button', { name: /Payment methods/ })
    await expect(trigger).toBeDisabled()
    await expect(trigger).toHaveAttribute('data-disabled', '')
    await expect(page.getByRole('button', { name: 'Usage this month' })).toBeEnabled()
  })

  test('select and toasts inside the dialog keep it open', async ({ visit, press }) => {
    const page = await visit('/components/collapsible')
    await press(page.getByRole('button', { name: 'Create API token' }))
    const dialog = page.getByRole('dialog', { name: 'Create API token' })
    await expect(dialog).toBeVisible()

    const expiration = dialog.getByRole('combobox', { name: 'Expiration' })
    await press(expiration)
    await press(page.getByRole('option', { name: '90 days' }))
    await expect(expiration).toHaveText('90 days')
    await press(expiration)
    await expect(page.getByRole('listbox')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('listbox')).toHaveCount(0)
    await expect(dialog).toBeVisible()

    await press(dialog.getByRole('switch', { name: 'Manage domains' }))
    await press(dialog.getByRole('button', { name: 'Request preview' }))
    const preview = dialog.getByText(/curl -X POST/)
    await expect(preview).toContainText('"expiresInDays":90')
    await expect(preview).toContainText('"domains-write"')

    await press(dialog.getByRole('button', { name: 'Copy request' }))
    const toast = page.getByRole('dialog', { name: 'Request copied' })
    await expect(toast).toBeVisible()
    await toast.hover()
    await press(toast.getByRole('button', { name: 'Dismiss notification' }))
    await expect(toast).toBeHidden()
    await expect(dialog).toBeVisible()

    await press(dialog.getByRole('button', { name: 'Create token' }))
    await expect(dialog).toHaveCount(0)
    await expect(page.getByRole('dialog', { name: 'Token created' })).toBeVisible()
  })

  test('examples show the CSS they use', async ({ visit, press }) => {
    const page = await visit('/components/collapsible')
    const example = page.locator('section.example', { has: page.locator('#horizontal') })
    await press(example.getByRole('tab', { name: 'CSS' }))
    const css = example.getByRole('tabpanel')
    await expect(css).toContainText('.collapsible-sidebar {')
    await expect(css).toContainText('--collapsible-panel-width')
    await expect(css).not.toContainText('.collapsible-dialog')
  })
})
