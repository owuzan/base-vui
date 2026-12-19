import { expect, test } from '../fixtures'

test.describe('Field page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/field')).text()
    expect(html).toContain('<h1 class="doc-title">Field</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).not.toContain('role="dialog"')
    expect(html).not.toContain('class="field-error"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('the hero validates on blur and links its messages', async ({ visit }) => {
    const page = await visit('/components/field')
    const hero = page.locator('.example-preview').first()
    const email = hero.getByRole('textbox', { name: 'Email' })
    await expect(email).toHaveAccessibleDescription(/receipt/)
    await email.focus()
    await email.blur()
    await expect(hero.getByText('Enter an email address.')).toBeVisible()
    await expect(email).toHaveAttribute('aria-invalid', 'true')
    await email.fill('ada')
    await email.blur()
    await expect(hero.getByText("That doesn't look like an email address.")).toBeVisible()
    await email.fill('ada@acme.dev')
    await email.blur()
    await expect(email).toHaveAttribute('data-valid', '')
    await expect(hero.locator('.field-error')).toHaveCount(0)
  })

  test('state flags follow the control', async ({ visit }) => {
    const page = await visit('/components/field')
    const input = page.getByRole('textbox', { name: 'Project name' })
    const flags = page.getByRole('list', { name: 'Field state' })
    await expect(flags.getByText('filled')).toHaveAttribute('data-on')
    await expect(flags.getByText('dirty')).not.toHaveAttribute('data-on')
    await input.fill('acme-docs')
    await expect(flags.getByText('dirty')).toHaveAttribute('data-on')
    await expect(flags.getByText('focused')).toHaveAttribute('data-on')
    await expect(page.getByTestId('project-name')).toHaveText('acme-docs')
    await input.blur()
    await expect(flags.getByText('touched')).toHaveAttribute('data-on')
    await expect(flags.getByText('focused')).not.toHaveAttribute('data-on')
  })

  test('async validation reports taken and free handles', async ({ visit }) => {
    const page = await visit('/components/field')
    const preview = page
      .locator('section.example', { has: page.locator('#async-validation') })
      .locator('.example-preview')
    const handle = preview.getByRole('textbox', { name: 'Handle' })
    await handle.fill('a')
    await expect(preview.getByText('Use at least 3 characters.')).toBeVisible()
    await handle.fill('admin')
    await expect(preview.getByText('Checking availability…')).toBeVisible()
    await expect(preview.getByText('@admin is already taken.')).toBeVisible()
    await handle.fill('acme-labs')
    await expect(preview.getByText('@acme-labs is available.')).toBeVisible()
    await expect(preview.getByText('@admin is already taken.')).toHaveCount(0)
  })

  test('validity renders the password checklist', async ({ visit }) => {
    const page = await visit('/components/field')
    const list = page.getByRole('list', { name: 'Password requirements' })
    await page.getByLabel('New password').fill('Correct-horse-9')
    await expect(list.locator('[data-met]')).toHaveCount(4)
    await page.getByLabel('New password').fill('short')
    await expect(list.locator('[data-met]')).toHaveCount(0)
  })

  test('radio items have their own labels and the group is required', async ({ visit, press }) => {
    const page = await visit('/components/field')
    const example = page
      .locator('section.example', { has: page.locator('#groups') })
      .locator('.example-preview')
    await press(example.getByRole('button', { name: 'Create project' }))
    await expect(example.getByText('Pick a region to deploy to.')).toBeVisible()
    await expect(example.getByRole('radio', { name: 'Singapore' })).toBeDisabled()
    const frankfurt = example.getByRole('radio', { name: 'Frankfurt' })
    await expect(frankfurt).toHaveAccessibleDescription(/lowest latency/)
    await press(example.getByText('Frankfurt', { exact: true }))
    await expect(frankfurt).toBeChecked()
    await expect(example.getByText('Pick a region to deploy to.')).toHaveCount(0)
    await press(example.getByRole('button', { name: 'Create project' }))
    await expect(page.getByTestId('region')).toHaveText('fra')
  })

  test('dialog form shows server errors, nested select and toast stay usable', async ({
    visit,
    press,
  }) => {
    const page = await visit('/components/field')
    await press(page.getByRole('button', { name: 'Invite teammates' }))
    const dialog = page.getByRole('dialog', { name: 'Invite teammates' })
    const email = dialog.getByRole('textbox', { name: 'Email' })

    await press(dialog.getByRole('button', { name: 'Send invite' }))
    await expect(dialog.getByText('Enter an email address.')).toBeVisible()
    await expect(email).toBeFocused()

    await email.fill('ada@acme.dev')
    await press(dialog.getByRole('button', { name: 'Send invite' }))
    await expect(dialog.getByText('ada@acme.dev is already on the team.')).toBeVisible()
    await expect(email).toHaveAttribute('aria-invalid', 'true')
    await email.fill('lin@acme.dev')
    await expect(dialog.getByText('ada@acme.dev is already on the team.')).toHaveCount(0)

    await press(dialog.getByRole('combobox', { name: 'Role' }))
    await press(page.getByRole('option', { name: 'Admin' }))
    await expect(dialog.getByRole('combobox', { name: 'Role' })).toHaveText('Admin')
    await expect(dialog).toBeVisible()

    await press(dialog.getByRole('button', { name: 'Send invite' }))
    const toast = page
      .getByRole('region', { name: 'Notifications' })
      .getByRole('dialog', { name: 'Invitation sent' })
    await expect(toast).toContainText('lin@acme.dev joins as admin.')
    await expect(email).toHaveValue('')
    await expect(dialog).toBeVisible()
    await toast.hover()
    await press(toast.getByRole('button', { name: 'Dismiss notification' }))
    await expect(toast).toHaveCount(0)
    await expect(dialog).toBeVisible()
  })
})
