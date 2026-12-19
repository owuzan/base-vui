import { expect, test } from '../fixtures'

test.describe('Button page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/button')).text()
    expect(html).toContain('<h1 class="doc-title">Button</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).not.toContain('role="dialog"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('a loading button keeps focus and blocks repeated submits', async ({ visit }) => {
    const page = await visit('/components/button')
    const example = page.locator('section.example', { has: page.locator('#loading') })
    const email = example.getByRole('textbox', { name: 'Email' })
    await email.fill('ada@example.com')
    const submit = example.getByRole('button', { name: 'Subscribe' })
    await submit.focus()
    await page.keyboard.press('Enter')
    const pending = example.getByRole('button', { name: 'Subscribing…' })
    await expect(pending).toHaveAttribute('aria-disabled', 'true')
    await expect(pending).toHaveAttribute('data-disabled', '')
    await expect(pending).toBeFocused()
    await page.keyboard.press('Enter')
    await email.press('Enter')
    await expect(page.getByTestId('newsletter-status')).toHaveText('Subscribed ada@example.com')
    await expect(example.getByRole('button', { name: 'Subscribe' })).toBeEnabled()
  })

  test('disabled buttons leave or keep the tab order', async ({ visit, press }) => {
    const page = await visit('/components/button')
    const example = page.locator('section.example', { has: page.locator('#disabled') })
    const deploy = example.getByRole('button', { name: 'Deploy' })
    const rollback = example.getByRole('button', { name: 'Rollback locked' })
    await expect(deploy).toBeDisabled()
    await expect(rollback).toHaveAttribute('aria-disabled', 'true')
    await expect(rollback).not.toHaveAttribute('disabled')

    await press(example.getByRole('switch'))
    await expect(example.getByRole('switch')).toHaveAttribute('aria-checked', 'false')
    await expect(deploy).toBeEnabled()
    await expect(example.getByRole('button', { name: 'Roll back' })).not.toHaveAttribute(
      'aria-disabled',
    )
  })

  test('a div button responds to pointer, Enter and Space', async ({ visit, press }) => {
    const page = await visit('/components/button')
    const tile = page.getByRole('button', { name: 'Upload files' })
    await expect(tile).toHaveAttribute('tabindex', '0')
    expect(await tile.evaluate((el) => el.tagName)).toBe('DIV')
    await press(tile)
    await expect(page.getByTestId('upload-opened')).toHaveText('1')
    await tile.focus()
    await page.keyboard.press('Enter')
    await page.keyboard.press('Space')
    await expect(page.getByTestId('upload-opened')).toHaveText('3')
  })

  test('toasts stay usable above the dialog and focus stays in it while deleting', async ({
    visit,
    press,
  }) => {
    const page = await visit('/components/button')
    await press(page.getByRole('button', { name: 'Delete project' }))
    const dialog = page.getByRole('dialog', { name: 'Delete acme-storefront?' })
    await expect(dialog).toBeVisible()

    await press(dialog.getByRole('button', { name: 'Copy ID' }))
    const copied = page.getByRole('dialog', { name: 'Project ID copied' })
    await expect(copied).toBeVisible()
    await copied.hover()
    await press(copied.getByRole('button', { name: 'Dismiss notification' }))
    await expect(copied).toBeHidden()
    await expect(dialog).toBeVisible()

    const confirm = dialog.getByRole('button', { name: 'Delete project' })
    await confirm.focus()
    await page.keyboard.press('Enter')
    const pending = dialog.getByRole('button', { name: 'Deleting…' })
    await expect(pending).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeVisible()
    await expect(dialog).toBeHidden()
    await expect(page.getByRole('dialog', { name: 'Project deleted' })).toBeVisible()
  })
})
