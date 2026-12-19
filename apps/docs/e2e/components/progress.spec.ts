import { expect, test } from '../fixtures'

test.describe('Progress page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/progress')).text()
    expect(html).toContain('<h1 class="doc-title">Progress</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).toContain('role="progressbar"')
    expect(html).toContain('aria-valuetext="64%"')
    expect(html).not.toContain('role="dialog"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('bars expose their values to assistive technology', async ({ visit }) => {
    const page = await visit('/components/progress')
    const exportBar = page.getByRole('progressbar', { name: 'Export data' })
    await expect(exportBar).toHaveAttribute('aria-valuenow', '64')
    await expect(exportBar).toHaveAttribute('data-progressing', '')
    await expect(exportBar.locator('.progress-indicator')).toHaveAttribute('style', /width: ?64%/)

    const runner = page.getByRole('progressbar', { name: 'Waiting for a build runner' })
    await expect(runner).not.toHaveAttribute('aria-valuenow')
    await expect(runner).toHaveAttribute('aria-valuetext', 'indeterminate progress')
    await expect(runner).toHaveAttribute('data-indeterminate', '')
    await expect(runner.locator('.progress-value')).toHaveText('Queued')

    const download = page.getByRole('progressbar', { name: 'macOS 15.2 update' })
    await expect(download).toHaveAttribute('aria-valuemax', '240')
    await expect(download).toHaveAttribute('aria-valuetext', '96 MB of 240 MB downloaded')
    await expect(download.locator('.progress-value')).toHaveText('96 MB of 240 MB')
    await expect(download.locator('.progress-indicator')).toHaveAttribute('style', /width: ?40%/)

    const setup = page.getByRole('progressbar', { name: 'Workspace setup' })
    await expect(setup).toHaveAttribute('aria-valuetext', 'Step 3 of 5')
    await expect(setup.locator('.progress-value')).toHaveText('Step 3 of 5')
  })

  test('live updates run from indeterminate to complete and can be cancelled', async ({
    visit,
    press,
  }) => {
    const page = await visit('/components/progress')
    const bar = page.getByRole('progressbar', { name: 'brand-assets.zip' })
    const phase = page.getByTestId('upload-phase')
    await expect(bar).toHaveAttribute('aria-valuenow', '0')

    await press(page.getByRole('button', { name: 'Start upload' }))
    await expect(phase).toHaveText('Compressing files')
    await expect(bar).toHaveAttribute('data-indeterminate', '')
    await expect(phase).toHaveText('Uploading')
    await press(page.getByRole('button', { name: 'Cancel' }))
    await expect(phase).toHaveText('Ready to upload')
    await expect(bar).toHaveAttribute('aria-valuenow', '0')

    await press(page.getByRole('button', { name: 'Start upload' }))
    await expect(phase).toHaveText('Uploaded', { timeout: 10_000 })
    await expect(bar).toHaveAttribute('aria-valuenow', '100')
    await expect(bar).toHaveAttribute('data-complete', '')
    await expect(bar.locator('.progress-value')).toHaveText('100%')
    await expect(page.getByRole('button', { name: 'Upload again' })).toBeVisible()
  })

  test('a toast tracks the upload and turns into a success toast', async ({ visit, press }) => {
    const page = await visit('/components/progress')
    await press(page.getByRole('button', { name: 'Upload 3 photos' }))
    const toast = page.locator('.toast', { hasText: 'Uploading 3 photos' })
    const bar = toast.getByRole('progressbar', { name: 'Upload progress' })
    await expect(bar).toBeVisible()
    await expect
      .poll(async () => Number(await bar.getAttribute('aria-valuenow')))
      .toBeGreaterThan(0)
    await expect(page.getByText('3 photos added to the Summer trip album.')).toBeVisible({
      timeout: 10_000,
    })
    await expect(page.locator('.toast .progress')).toHaveCount(0)
  })

  test('dialog: restore completes and a toast shows while the modal is open', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/progress')
    await press(page.getByRole('button', { name: 'Restore backup' }))
    const dialog = page.getByRole('dialog', { name: 'Restore backup' })
    await press(dialog.getByRole('button', { name: 'Restore', exact: true }))
    const restoring = dialog.getByRole('button', { name: 'Restoring…' })
    await expect(restoring).toHaveAttribute('aria-disabled', 'true')
    if (!hasTouch) await expect(restoring).toBeFocused()
    await expect(dialog.getByRole('progressbar', { name: 'Verifying snapshot' })).toBeVisible()

    const bar = dialog.getByRole('progressbar', { name: 'Restoring files' })
    await expect(bar).toHaveAttribute('data-complete', '', { timeout: 10_000 })
    const toast = page.locator('.toast', { hasText: 'Backup restored' })
    await expect(toast).toBeVisible()
    await expect(dialog).toBeVisible()
    if (!hasTouch) await expect(dialog.getByRole('button', { name: 'Done' })).toBeFocused()

    await press(toast.getByLabel('Dismiss notification'))
    await expect(toast).toHaveCount(0)
    await expect(dialog).toBeVisible()

    await press(dialog.getByRole('button', { name: 'Done' }))
    await expect(dialog).toHaveCount(0)
  })

  test('dialog: Escape cancels a running restore', async ({ visit, hasTouch }) => {
    test.skip(hasTouch, 'keyboard flow')
    const page = await visit('/components/progress')
    const trigger = page.getByRole('button', { name: 'Restore backup' })
    await trigger.click()
    const dialog = page.getByRole('dialog', { name: 'Restore backup' })
    await dialog.getByRole('button', { name: 'Restore', exact: true }).click()
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(trigger).toBeFocused()

    await trigger.click()
    await expect(dialog.getByRole('progressbar', { name: 'Restoring files' })).toHaveAttribute(
      'aria-valuenow',
      '0',
    )
    await expect(dialog.getByRole('button', { name: 'Restore', exact: true })).toBeEnabled()
  })

  test('examples show the CSS they use', async ({ visit, press }) => {
    const page = await visit('/components/progress')
    const example = page.locator('section.example', { has: page.locator('#format') })
    await press(example.getByRole('tab', { name: 'CSS' }))
    const css = example.getByRole('tabpanel')
    await expect(css).toContainText('.progress-track-steps {')
    await expect(css).not.toContainText('.progress-card')
  })
})
