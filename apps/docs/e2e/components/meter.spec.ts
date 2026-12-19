import { expect, test } from '../fixtures'

test.describe('Meter page', () => {
  test('server HTML has the page content and accessible meters', async ({ request }) => {
    const html = await (await request.get('/components/meter')).text()
    expect(html).toContain('<h1 class="doc-title">Meter</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).toContain('role="meter"')
    expect(html).toContain('aria-valuetext="24%"')
    expect(html).not.toContain('role="dialog"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('meters expose their range, value text and fill', async ({ visit }) => {
    const page = await visit('/components/meter')
    const storage = page.getByRole('meter', { name: 'Storage used' })
    await expect(storage).toHaveAttribute('aria-valuenow', '24')
    await expect(storage).toHaveAttribute('aria-valuemin', '0')
    await expect(storage).toHaveAttribute('aria-valuemax', '100')
    const fill = storage.locator('.meter-indicator')
    expect(await fill.evaluate((el) => (el as HTMLElement).style.width)).toBe('24%')

    await expect(page.getByRole('meter', { name: 'API requests' })).toHaveAttribute(
      'aria-valuetext',
      '63%',
    )
    const spend = page.getByRole('meter', { name: 'Monthly spend' })
    await expect(spend).toHaveAttribute('aria-valuetext', '$1,240')
    await expect(spend).toContainText('$1,240 of $2,000')
    await expect(page.getByRole('meter', { name: 'Bandwidth' })).toHaveAttribute(
      'aria-valuetext',
      /^312,5\sGB$/,
    )

    const disk = page.getByRole('meter', { name: 'Disk' })
    await expect(disk).toHaveAttribute('aria-valuetext', '94%, danger')
    await expect(disk.locator('.meter-indicator')).toHaveAttribute('data-level', 'danger')
  })

  test('password strength follows the input', async ({ visit }) => {
    const page = await visit('/components/meter')
    const strength = page.getByRole('meter', { name: 'Strength' })
    await expect(strength).toHaveAttribute('aria-valuetext', 'Too short')
    await page.getByLabel('Password').fill('correcthorse')
    await expect(strength).toHaveAttribute('aria-valuetext', 'Weak')
    await page.getByLabel('Password').fill('Correct-horse-42')
    await expect(strength).toHaveAttribute('aria-valuetext', 'Strong')
    await expect(strength).toHaveAttribute('aria-valuenow', '4')
    await expect(strength.locator('.meter-indicator')).toHaveAttribute('data-level', 'success')
  })

  test('clearing the cache in a dialog updates the meters and toasts above it', async ({
    visit,
    press,
  }) => {
    const page = await visit('/components/meter')
    await press(page.getByRole('button', { name: 'Manage storage' }))
    const dialog = page.getByRole('dialog', { name: 'Storage' })
    const used = dialog.getByRole('meter', { name: 'Used' })
    await expect(used).toHaveAttribute('aria-valuetext', '45.2 GB')

    await press(dialog.getByRole('button', { name: 'Clear cache' }))
    await expect(used).toHaveAttribute('aria-valuetext', '35.6 GB')
    await expect(dialog.getByRole('meter', { name: 'Cache' })).toHaveAttribute('aria-valuenow', '0')
    await expect(dialog.getByRole('button', { name: 'Clear cache' })).toBeDisabled()

    const toast = page.getByRole('dialog', { name: 'Cache cleared' })
    await expect(toast).toContainText('Freed 9.6 GB of storage.')
    await toast.hover()
    await press(toast.getByRole('button', { name: 'Dismiss notification' }))
    await expect(toast).toBeHidden()
    await expect(dialog).toBeVisible()
  })

  test('examples show the CSS they use', async ({ visit, press }) => {
    const page = await visit('/components/meter')
    const example = page.locator('section.example', { has: page.locator('#thresholds') })
    await press(example.getByRole('tab', { name: 'CSS' }))
    const css = example.getByRole('tabpanel')
    await expect(css).toContainText(".meter-indicator[data-level='danger'] {")
    await expect(css).not.toContainText(".meter[data-size='sm']")
  })
})
