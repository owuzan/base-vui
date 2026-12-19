import type { Page } from '@playwright/test'
import { expect, test } from '../fixtures'

const demo = (page: Page, id?: string) =>
  (id
    ? page.locator('section.example', { has: page.locator(`#${id}`) })
    : page.locator('section.example').first()
  ).locator('.example-preview')

test.describe('Form page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/form')).text()
    expect(html).toContain('<h1 class="doc-title">Form</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).toContain('novalidate')
    expect(html).not.toContain('role="dialog"')
    expect(html).not.toContain('role="listbox"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('hero shows server errors and focuses the field', async ({ visit, press }) => {
    const page = await visit('/components/form')
    const hero = demo(page)
    const homepage = hero.getByRole('textbox', { name: 'Homepage' })
    await press(hero.getByRole('button', { name: 'Save' }))
    await expect(hero.getByText('The example domain is not allowed.')).toBeVisible()
    await expect(homepage).toBeFocused()
    await expect(homepage).toHaveAttribute('aria-invalid', 'true')

    await homepage.fill('https://acme.dev')
    await expect(hero.getByText('The example domain is not allowed.')).toBeHidden()
    await press(hero.getByRole('button', { name: 'Save' }))
    await expect(page.getByTestId('homepage')).toHaveText('https://acme.dev')
  })

  test('submits values as an object, including a Select', async ({ visit, press }) => {
    const page = await visit('/components/form')
    await press(page.getByRole('combobox', { name: 'Region' }))
    await press(page.getByRole('option', { name: 'Asia Pacific' }))
    await page.getByRole('spinbutton', { name: 'Seats' }).fill('80')
    await press(page.getByRole('button', { name: 'Create project' }))
    await expect(demo(page, 'submit-values').getByText('Plans go up to 50 seats.')).toBeVisible()
    await expect(page.getByRole('spinbutton', { name: 'Seats' })).toBeFocused()

    await page.getByRole('spinbutton', { name: 'Seats' }).fill('12')
    await press(page.getByRole('button', { name: 'Create project' }))
    const payload = JSON.parse((await page.getByTestId('payload').textContent())!)
    expect(payload).toEqual({ project_name: 'Storefront', region_id: 'ap-south', seat_count: 12 })
  })

  test('schema errors map to their fields', async ({ visit, press }) => {
    const page = await visit('/components/form')
    const example = demo(page, 'schema')
    await press(example.getByRole('button', { name: 'Submit' }))
    await expect(example.getByText('Name is required.')).toBeVisible()
    await expect(example.getByText('Age must be a number.')).toBeVisible()
    await expect(example.getByRole('textbox', { name: 'Name' })).toBeFocused()

    await example.getByRole('textbox', { name: 'Name' }).fill('Ada')
    await expect(example.getByText('Name is required.')).toBeHidden()
    await example.getByRole('textbox', { name: 'Age' }).fill('-3')
    await press(example.getByRole('button', { name: 'Submit' }))
    await expect(example.getByText('Age must be a positive number.')).toBeVisible()
    await example.getByRole('textbox', { name: 'Age' }).fill('36')
    await press(example.getByRole('button', { name: 'Submit' }))
    await expect(page.getByTestId('schema-result')).toHaveText('Ada, 36')
  })

  test('validates while typing', async ({ visit, press }) => {
    const page = await visit('/components/form')
    const example = demo(page, 'validation-mode')
    const username = example.getByRole('textbox', { name: 'Username' })
    await username.fill('admin')
    await expect(example.getByText('@admin is already taken.')).toBeVisible()
    await username.fill('ada')
    await expect(example.getByText('@admin is already taken.')).toBeHidden()

    const password = example.getByLabel('Password', { exact: true })
    await password.fill('short')
    await expect(example.getByText('At least 8 characters.')).toBeVisible()
    await expect(example.getByText('At least one number.')).toBeVisible()
    await password.fill('longer-pass-1')
    await expect(example.getByText('At least 8 characters.')).toBeHidden()

    const confirm = example.getByLabel('Confirm password')
    await confirm.fill('longer-pass-2')
    await expect(example.getByText('Passwords do not match.')).toBeHidden()
    await confirm.blur()
    await expect(example.getByText('Passwords do not match.')).toBeVisible()
    await confirm.fill('longer-pass-1')
    await press(example.getByRole('button', { name: 'Create account' }))
    await expect(page.getByTestId('account')).toHaveText('@ada')
  })

  test('validates one field or all fields on demand', async ({ visit, press }) => {
    const page = await visit('/components/form')
    const example = demo(page, 'validate')
    await press(example.getByRole('button', { name: 'Check email' }))
    await expect(example.getByRole('textbox', { name: 'Billing email' })).toHaveAttribute(
      'aria-invalid',
      'true',
    )
    await expect(example.getByText('Enter a VAT number.')).toBeHidden()
    await press(example.getByRole('button', { name: 'Check all' }))
    await expect(example.getByText('Enter a VAT number.')).toBeVisible()

    await example.getByRole('textbox', { name: 'Billing email' }).fill('billing@acme.dev')
    await example.getByRole('textbox', { name: 'VAT number' }).fill('DE123456789')
    await press(example.getByRole('button', { name: 'Save' }))
    await expect(page.getByTestId('billing')).toBeVisible()
  })

  test('form in a dialog keeps the dialog open for the select and toasts', async ({
    visit,
    press,
  }) => {
    const page = await visit('/components/form')
    await press(page.getByRole('button', { name: 'Invite people' }))
    const dialog = page.getByRole('dialog', { name: 'Invite people' })
    const email = dialog.getByRole('textbox', { name: 'Email' })

    await email.fill('ada@acme.dev')
    await press(dialog.getByRole('button', { name: 'Send invite' }))
    await expect(dialog.getByText('ada@acme.dev is already on the team.')).toBeVisible()
    await expect(email).toBeFocused()

    await email.fill('grace@acme.dev')
    await press(dialog.getByRole('combobox', { name: 'Role' }))
    await press(page.getByRole('option', { name: 'Admin' }))
    await expect(dialog).toBeVisible()
    await press(dialog.getByRole('button', { name: 'Send invite' }))
    const toast = page.getByRole('dialog', { name: 'Invite sent' })
    await expect(toast).toContainText('grace@acme.dev joins as Admin.')
    await expect(email).toHaveValue('')
    await expect(dialog).toBeVisible()

    await toast.hover()
    await press(toast.getByRole('button', { name: 'Dismiss notification' }))
    await expect(toast).toBeHidden()
    await expect(dialog).toBeVisible()
  })
})
