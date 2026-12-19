import { expect, test } from '../fixtures'

test.describe('Forms guide', () => {
  test('server HTML has the guide and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/guides/forms')).text()
    expect(html).toContain('<h1 class="doc-title">Forms</h1>')
    expect(html).toContain('Using a form library')
    expect(html).toContain('class="shiki')
    expect(html).toContain('novalidate')
    expect(html).not.toContain('role="listbox"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('the complete form validates, shows server errors and submits', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/guides/forms')
    const demo = page.locator('section.example').first().locator('.example-preview')
    const name = demo.getByRole('textbox', { name: 'Server name' })
    const launch = demo.getByRole('button', { name: 'Launch server' })

    await press(launch)
    await expect(demo.getByText('Name the server.')).toBeVisible()
    await expect(demo.getByText('Pick a region.')).toBeVisible()
    await expect(name).toHaveAttribute('aria-invalid', 'true')
    if (!hasTouch) await expect(name).toBeFocused()

    await name.fill('admin')
    await expect(demo.getByText('"admin" is a reserved name.')).toBeVisible()
    await name.fill('production')
    await expect(name).not.toHaveAttribute('data-invalid')
    await press(demo.getByRole('combobox', { name: 'Region' }))
    await press(page.getByRole('option', { name: 'Frankfurt' }))
    await expect(demo.getByText('Pick a region.')).toBeHidden()
    await press(demo.getByRole('radio', { name: 'Medium' }))

    await press(launch)
    await expect(demo.getByText('A server named "production" already exists.')).toBeVisible()
    await expect(name).toHaveAttribute('data-invalid', '')
    await expect(page.getByTestId('forms-launched')).toHaveCount(0)

    await name.fill('web-1')
    await expect(demo.getByText('A server named "production" already exists.')).toBeHidden()
    await press(demo.getByRole('switch', { name: 'Daily backups' }))
    await press(launch)
    await expect(page.getByTestId('forms-launched')).toHaveText('web-1, fra, medium, backups off')
  })

  test('native submit sends hidden inputs in FormData', async ({ visit, press }) => {
    const page = await visit('/guides/forms')
    const demo = page.locator('section.example').nth(1).locator('.example-preview')
    const email = demo.getByRole('textbox', { name: 'Work email' })
    const submit = demo.getByRole('button', { name: 'Start trial' })

    await email.fill('ada')
    await press(submit)
    await expect(demo.getByText('This does not look like an email address.')).toBeVisible()
    await expect(page.getByTestId('forms-body')).toHaveCount(0)

    await email.fill('ada@acme.dev')
    await press(demo.getByRole('combobox', { name: 'Plan' }))
    await press(page.getByRole('option', { name: 'Team' }))
    await press(submit)
    await expect(page.getByTestId('forms-body')).toHaveText(
      'email=ada@acme.dev&plan=team&updates=on',
    )
  })
})
