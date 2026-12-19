import type { Page } from '@playwright/test'
import { expect, test } from '../fixtures'

function example(page: Page, id: string) {
  return page
    .locator('section.example', { has: page.locator(`#${id}`) })
    .locator('.example-preview')
}

test.describe('Fieldset page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/fieldset')).text()
    expect(html).toContain('<h1 class="doc-title">Fieldset</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).toContain('<fieldset')
    expect(html).not.toContain('role="dialog"')
    expect(html).not.toContain('role="listbox"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('the hero is a group named by its legend', async ({ visit }) => {
    const page = await visit('/components/fieldset')
    const hero = page.locator('.example-preview').first()
    const group = hero.getByRole('group', { name: 'Billing details' })
    await expect(group).toBeVisible()
    await group.getByRole('textbox', { name: 'Company' }).fill('Acme Inc.')
    await expect(group.getByRole('textbox', { name: 'Company' })).toHaveValue('Acme Inc.')
    await expect(group.getByRole('textbox', { name: 'Tax ID' })).toHaveAccessibleDescription(
      /every invoice/,
    )
  })

  test('a disabled fieldset disables its fields and skips their validation', async ({
    visit,
    press,
  }) => {
    const page = await visit('/components/fieldset')
    const preview = example(page, 'disabled')
    const billing = preview.getByRole('group', { name: 'Billing address' })
    const shipping = preview.getByRole('group', { name: 'Shipping address' })
    await expect(billing).toHaveAttribute('data-disabled', '')
    await expect(billing.getByRole('textbox', { name: 'Street' })).toBeDisabled()

    await press(preview.getByRole('button', { name: 'Save addresses' }))
    await expect(shipping.getByText('Enter a street.')).toBeVisible()
    await expect(billing.getByText('Enter a street.')).toHaveCount(0)
    await shipping.getByRole('textbox', { name: 'Street' }).fill('12 Harbour Rd')
    await shipping.getByRole('textbox', { name: 'City' }).fill('Bristol')
    await press(preview.getByRole('button', { name: 'Save addresses' }))
    await expect(page.getByTestId('addresses')).toHaveText(
      'ships to 12 Harbour Rd, Bristol; billed to same as shipping',
    )

    await press(preview.getByRole('checkbox', { name: 'Bill to the shipping address' }))
    await expect(billing).not.toHaveAttribute('data-disabled')
    await expect(billing.getByRole('textbox', { name: 'Street' })).toBeEnabled()
    await press(preview.getByRole('button', { name: 'Save addresses' }))
    await expect(billing.getByText('Enter a street.')).toBeVisible()
    await billing.getByRole('textbox', { name: 'Street' }).fill('1 Main St')
    await billing.getByRole('textbox', { name: 'City' }).fill('Leeds')
    await press(preview.getByRole('button', { name: 'Save addresses' }))
    await expect(page.getByTestId('addresses')).toHaveText(
      'ships to 12 Harbour Rd, Bristol; billed to 1 Main St, Leeds',
    )
  })

  test('nested fieldsets inherit the disabled state', async ({ visit, press }) => {
    const page = await visit('/components/fieldset')
    const preview = example(page, 'nested')
    const outer = preview.getByRole('group', { name: 'Email notifications' })
    const digest = preview.getByRole('group', { name: /Digest delivery/ })
    const day = digest.getByRole('combobox', { name: 'Send on' })
    await expect(digest).toContainText('On')
    await expect(day).toBeEnabled()

    await press(preview.getByRole('checkbox', { name: 'Weekly usage digest' }))
    await expect(digest).toHaveAttribute('data-disabled', '')
    await expect(digest).toContainText('Off')
    await expect(day).toBeDisabled()
    await press(preview.getByRole('checkbox', { name: 'Weekly usage digest' }))
    await expect(day).toBeEnabled()

    await press(day)
    await press(page.getByRole('option', { name: 'Friday' }))
    await expect(day).toHaveText('Friday')

    await press(preview.getByRole('switch', { name: 'Pause notifications' }))
    await expect(outer).toHaveAttribute('data-disabled', '')
    await expect(preview.getByRole('checkbox', { name: 'Failed deployments' })).toBeDisabled()
    await expect(preview.getByRole('checkbox', { name: 'Weekly usage digest' })).toBeChecked()
    await expect(digest).toHaveAttribute('data-disabled', '')
    await expect(digest).toContainText('Off')
    await expect(day).toBeDisabled()
  })

  test('the radio group is labelled by the legend and submits its value', async ({
    visit,
    press,
  }) => {
    const page = await visit('/components/fieldset')
    const preview = example(page, 'radio-group')
    const group = preview.getByRole('radiogroup', { name: 'Storage type' })
    await expect(group).toHaveJSProperty('tagName', 'DIV')
    await expect(group.getByRole('radio', { name: 'SSD' })).toBeChecked()
    await expect(group.getByRole('radio', { name: 'NVMe' })).toHaveAccessibleDescription(
      /Lowest latency/,
    )
    await group.getByRole('radio', { name: 'SSD' }).focus()
    await page.keyboard.press('ArrowDown')
    await expect(group.getByRole('radio', { name: 'NVMe' })).toBeChecked()
    await press(preview.getByRole('button', { name: 'Create volume' }))
    await expect(page.getByTestId('storage')).toHaveText('nvme')
  })

  test('saving locks the dialog form and a toast confirms it', async ({ visit, press }) => {
    const page = await visit('/components/fieldset')
    await press(page.getByRole('button', { name: 'Project settings' }))
    const dialog = page.getByRole('dialog', { name: 'Project settings' })
    const name = dialog.getByRole('textbox', { name: 'Project name' })
    const region = dialog.getByRole('combobox', { name: 'Region' })

    await press(region)
    await press(page.getByRole('option', { name: 'Singapore' }))
    await expect(region).toHaveText('Singapore')
    await expect(dialog).toBeVisible()

    await name.fill('')
    await press(dialog.getByRole('button', { name: 'Save changes' }))
    await expect(dialog.getByText('Enter a project name.')).toBeVisible()
    await name.fill('Acme Docs')

    await press(dialog.getByRole('button', { name: 'Save changes' }))
    await expect(dialog.getByRole('button', { name: 'Saving…' })).toBeDisabled()
    await expect(name).toBeDisabled()
    await expect(region).toBeDisabled()
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeDisabled()

    const toast = page
      .getByRole('region', { name: 'Notifications' })
      .getByRole('dialog', { name: 'Settings saved' })
    await expect(toast).toContainText('Acme Docs now deploys to Singapore.')
    await expect(name).toBeEnabled()
    await expect(dialog.getByRole('button', { name: 'Save changes' })).toBeFocused()
    await expect(dialog).toBeVisible()
    await toast.hover()
    await press(toast.getByRole('button', { name: 'Dismiss notification' }))
    await expect(toast).toHaveCount(0)
    await expect(dialog).toBeVisible()
    await press(dialog.getByRole('button', { name: 'Close' }))
    await expect(dialog).toHaveCount(0)
  })
})
