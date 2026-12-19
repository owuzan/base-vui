import { expect, test } from '../fixtures'

test.describe('Input page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/input')).text()
    expect(html).toContain('<h1 class="doc-title">Input</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).toContain('placeholder="Ada Lovelace"')
    expect(html).toContain('<textarea')
    expect(html).not.toContain('role="dialog"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('the hero input is labelled by its wrapping label', async ({ visit }) => {
    const page = await visit('/components/input')
    const name = page.getByRole('textbox', { name: 'Name', exact: true })
    await name.fill('Grace Hopper')
    await expect(name).toHaveValue('Grace Hopper')
  })

  test('v-model drives derived state', async ({ visit }) => {
    const page = await visit('/components/input')
    const project = page.getByRole('textbox', { name: 'Project name' })
    await expect(page.getByTestId('project-slug')).toHaveText('marketing-site')
    await project.fill('  Docs & Blog 2026 ')
    await expect(page.getByTestId('project-slug')).toHaveText('docs-blog-2026')
    await project.fill('')
    await expect(page.getByTestId('project-slug')).toHaveText('untitled')
  })

  test('a canceled change keeps the previous value', async ({ visit }) => {
    const page = await visit('/components/input')
    const port = page.getByRole('textbox', { name: 'Port' })
    await expect(port).toHaveAccessibleName('Port')
    await port.fill('')
    await port.pressSequentially('80a8x0')
    await expect(port).toHaveValue('8080')
    await expect(page.getByTestId('port')).toHaveText('localhost:8080')
    await port.pressSequentially('12')
    await expect(port).toHaveValue('80801')
  })

  test('search filters the list and the clear button refocuses the input', async ({
    visit,
    press,
  }) => {
    const page = await visit('/components/input')
    const search = page.getByRole('searchbox', { name: 'Search regions' })
    const results = page.getByRole('list', { name: 'Regions' }).getByRole('listitem')
    await expect(results).toHaveCount(8)
    await search.fill('syd')
    await expect(results).toHaveText(['Sydney'])
    await search.fill('xyz')
    await expect(results).toHaveText(['No regions found.'])
    await press(page.getByRole('button', { name: 'Clear search' }))
    await expect(search).toHaveValue('')
    await expect(search).toBeFocused()
    await expect(results).toHaveCount(8)
  })

  test('as="textarea" renders a textarea with a live counter', async ({ visit }) => {
    const page = await visit('/components/input')
    const feedback = page.getByRole('textbox', { name: 'Feedback' })
    await expect(feedback).toHaveJSProperty('tagName', 'TEXTAREA')
    await expect(feedback).toHaveAccessibleName('Feedback')
    await feedback.fill('Line one\nLine two')
    await expect(feedback).toHaveValue('Line one\nLine two')
    await expect(page.getByTestId('feedback-count')).toHaveText('17')
  })

  test('field validation blocks submit until the username is valid', async ({ visit, press }) => {
    const page = await visit('/components/input')
    const demos = page.locator('.example-preview')
    const username = page.getByRole('textbox', { name: 'Username' })
    const submit = page.getByRole('button', { name: 'Claim username' })
    await press(submit)
    await expect(demos.getByText('Choose a username.')).toBeVisible()
    await expect(username).toHaveAttribute('data-invalid', '')
    await expect(username).toBeFocused()
    await username.fill('ad')
    await press(submit)
    await expect(demos.getByText('Use at least 3 characters.')).toBeVisible()
    await username.fill('Ada!')
    await press(submit)
    await expect(demos.getByText('Only lowercase letters, numbers and dashes.')).toBeVisible()
    await username.fill('admin')
    await press(submit)
    await expect(demos.getByText('That username is already taken.')).toBeVisible()
    await username.fill('ada-l')
    await press(submit)
    await expect(page.getByTestId('username')).toHaveText('@ada-l')
    await expect(username).toHaveAttribute('data-valid', '')
    await expect(username).toHaveAttribute('data-dirty', '')
  })

  test('toasts stay usable while the invite dialog is open', async ({ visit, press, hasTouch }) => {
    const page = await visit('/components/input')
    await press(page.getByRole('button', { name: 'Invite people' }))
    const dialog = page.getByRole('dialog', { name: 'Invite people' })
    const email = dialog.getByRole('textbox', { name: 'Email address' })
    // Opening by touch focuses the popup itself so no virtual keyboard pops up.
    if (!hasTouch) await expect(email).toBeFocused()
    await email.fill('linus@acme.dev')
    await email.press('Enter')
    await expect(email).toHaveValue('')
    const invited = dialog.getByRole('list', { name: 'Invited' })
    await expect(invited.getByRole('listitem')).toHaveCount(2)

    const toast = page.locator('.toast').filter({ hasText: 'linus@acme.dev' })
    await expect(toast).toBeVisible()
    await press(toast.getByRole('button', { name: 'Undo' }))
    await expect(toast).toBeHidden()
    await expect(dialog).toBeVisible()
    await expect(invited.getByRole('listitem')).toHaveCount(1)

    await email.fill('ada@acme.dev')
    await press(dialog.getByRole('button', { name: 'Invite', exact: true }))
    await email.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(page.getByTestId('invited')).toHaveText('2')
  })
})
