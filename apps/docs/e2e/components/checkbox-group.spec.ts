import { expect, test } from '../fixtures'

test.describe('Checkbox Group page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/checkbox-group')).text()
    expect(html).toContain('<h1 class="doc-title">Checkbox Group</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).toContain('role="checkbox"')
    expect(html).not.toContain('role="dialog"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('the hero group is labelled and toggles from its labels', async ({ visit, press }) => {
    const page = await visit('/components/checkbox-group')
    const group = page.getByRole('group', { name: 'Apples' }).first()
    await expect(group.getByRole('checkbox', { name: 'Fuji' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    await press(group.getByText('Gala'))
    await expect(group.getByRole('checkbox', { name: 'Gala' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
  })

  test('the parent checkbox cycles mixed, all, none and back', async ({ visit, press }) => {
    const page = await visit('/components/checkbox-group')
    const example = page.locator('section.example', { has: page.locator('#parent') })
    const parent = example.getByRole('checkbox', { name: 'Apples' })
    const readout = page.getByTestId('apples')
    await expect(parent).toHaveAttribute('aria-checked', 'mixed')
    await press(parent)
    await expect(readout).toHaveText('fuji-apple, gala-apple, granny-smith-apple')
    await expect(parent).toHaveAttribute('aria-checked', 'true')
    await press(parent)
    await expect(readout).toHaveText('none')
    await press(parent)
    await expect(readout).toHaveText('gala-apple')
    await expect(parent).toHaveAttribute('aria-checked', 'mixed')

    await parent.focus()
    await page.keyboard.press('Space')
    await expect(parent).toHaveAttribute('aria-checked', 'true')
  })

  test('nested groups keep their parents in sync', async ({ visit, press }) => {
    const page = await visit('/components/checkbox-group')
    const example = page.locator('section.example', { has: page.locator('#nested') })
    const manage = example.getByRole('checkbox', { name: 'Manage users' })
    const root = example.getByRole('checkbox', { name: 'User permissions' })
    await expect(manage).toHaveAttribute('aria-checked', 'mixed')
    await expect(root).toHaveAttribute('aria-checked', 'mixed')
    for (const name of ['Create users', 'Delete users', 'Assign roles']) {
      await press(example.getByRole('checkbox', { name }))
    }
    await expect(manage).toHaveAttribute('aria-checked', 'true')
    await press(example.getByRole('checkbox', { name: 'Access reports' }))
    await expect(root).toHaveAttribute('aria-checked', 'true')
    await press(root)
    await expect(manage).toHaveAttribute('aria-checked', 'false')
    await expect(example.getByRole('checkbox', { name: 'Edit users' })).toHaveAttribute(
      'aria-checked',
      'false',
    )
  })

  test('the parent checkbox leaves disabled items alone', async ({ visit, press }) => {
    const page = await visit('/components/checkbox-group')
    const example = page.locator('section.example', { has: page.locator('#disabled') })
    const parent = example.getByRole('checkbox', { name: 'Accept all cookies' })
    const necessary = example.getByRole('checkbox', { name: /Strictly necessary/ })
    await expect(necessary).toHaveAttribute('aria-disabled', 'true')
    await press(parent)
    await expect(page.getByTestId('consent')).toHaveText(
      'necessary, analytics, marketing, personalization',
    )
    await press(parent)
    await expect(page.getByTestId('consent')).toHaveText('necessary')
    await expect(necessary).toHaveAttribute('aria-checked', 'true')
  })

  test('native buttons are labelled by sibling labels', async ({ visit, press }) => {
    const page = await visit('/components/checkbox-group')
    const group = page.getByRole('group', { name: 'Allowed network protocols' })
    const http = group.getByRole('checkbox', { name: 'HTTP', exact: true })
    await expect(http).toHaveJSProperty('tagName', 'BUTTON')
    await press(group.getByText('HTTP', { exact: true }))
    await expect(http).toHaveAttribute('aria-checked', 'true')
  })

  test('the form validates and submits the checked values', async ({ visit, press }) => {
    const page = await visit('/components/checkbox-group')
    const group = page.getByRole('group', { name: 'Newsletter topics' })
    await press(group.getByText('Product updates'))
    await press(page.getByRole('button', { name: 'Subscribe' }))
    await expect(page.getByText('Choose at least one topic.', { exact: true })).toBeVisible()
    await expect(group.getByRole('checkbox', { name: 'Product updates' })).toBeFocused()

    await press(group.getByText('Security advisories'))
    await expect(page.getByText('Choose at least one topic.', { exact: true })).toHaveCount(0)
    await press(group.getByText('Events'))
    await press(page.getByRole('button', { name: 'Subscribe' }))
    await expect(page.getByTestId('topics')).toHaveText('security, events')
  })

  test('a toast inside the dialog does not close it', async ({ visit, press }) => {
    const page = await visit('/components/checkbox-group')
    await press(page.getByRole('button', { name: 'Email alerts' }))
    const dialog = page.getByRole('dialog', { name: 'Email alerts' })
    const all = dialog.getByRole('checkbox', { name: 'All events' })
    await expect(all).toHaveAttribute('aria-checked', 'mixed')
    await press(all)
    await expect(all).toHaveAttribute('aria-checked', 'true')

    await press(dialog.getByRole('button', { name: 'Send test' }))
    const toast = page.getByRole('dialog', { name: 'Test email sent' })
    await expect(toast).toContainText('4 of 4 alerts are on.')
    await toast.hover()
    await press(toast.getByRole('button', { name: 'Dismiss notification' }))
    await expect(toast).toBeHidden()
    await expect(dialog).toBeVisible()

    await press(dialog.getByRole('button', { name: 'Cancel' }))
    await expect(dialog).toHaveCount(0)
    await press(page.getByRole('button', { name: 'Email alerts' }))
    await expect(
      page.getByRole('dialog', { name: 'Email alerts' }).getByRole('checkbox', {
        name: 'All events',
      }),
    ).toHaveAttribute('aria-checked', 'mixed')
  })

  test('examples show their template and the CSS they use', async ({ visit, press }) => {
    const page = await visit('/components/checkbox-group')
    const example = page.locator('section.example', { has: page.locator('#disabled') })
    await press(example.getByRole('tab', { name: 'CSS' }))
    const css = example.getByRole('tabpanel')
    await expect(css).toContainText('.checkbox-group-card {')
    await expect(css).not.toContainText('.dialog-popup')
  })
})
