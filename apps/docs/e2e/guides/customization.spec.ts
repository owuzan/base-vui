import { expect, test } from '../fixtures'

test.describe('Customization guide', () => {
  test('server HTML has the guide and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/guides/customization')).text()
    expect(html).toContain('<h1 class="doc-title">Customization</h1>')
    expect(html).toContain('Controlled and uncontrolled state')
    expect(html).toContain('class="shiki')
    expect(html).not.toContain('role="dialog"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('an outside press is canceled while the popover has unsent text', async ({
    visit,
    press,
  }) => {
    const page = await visit('/guides/customization')
    const trigger = page.getByRole('button', { name: 'Add feedback' })
    const popover = page.getByRole('dialog', { name: 'Feedback' })
    const outside = page.getByText('The popover below stays open')

    await press(trigger)
    await expect(popover).toBeVisible()
    await press(outside)
    await expect(popover).toHaveCount(0)
    await expect(page.getByTestId('customization-canceled')).toHaveText('nothing yet')

    await press(trigger)
    await popover.getByRole('textbox', { name: 'Feedback' }).fill('Dark mode please')
    await press(outside)
    await expect(popover).toBeVisible()
    await expect(page.getByTestId('customization-canceled')).toContainText('outside-press')

    await press(popover.getByRole('button', { name: 'Discard' }))
    await expect(popover).toHaveCount(0)
  })

  test('allowPropagation lets Escape close the dialog around a combobox', async ({
    visit,
    press,
  }) => {
    const page = await visit('/guides/customization')
    const trigger = page.getByRole('button', { name: 'Assign reviewer' })
    const dialog = page.getByRole('dialog', { name: 'Assign reviewer' })
    const reviewer = page.getByTestId('customization-reviewer')

    await press(trigger)
    const input = dialog.getByRole('combobox', { name: 'Reviewer' })
    await input.focus()
    await page.keyboard.press('Escape')
    await expect(reviewer).toHaveText('none')
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)

    await press(trigger)
    await press(dialog.getByRole('switch'))
    await input.fill('Ada')
    await press(page.getByRole('option', { name: 'Ada Lovelace' }))
    await expect(reviewer).toHaveText('Ada Lovelace')
    await expect(page.getByRole('listbox')).toHaveCount(0)
    await input.focus()
    await page.keyboard.press('Escape')
    await expect(reviewer).toHaveText('none')
    await expect(dialog).toHaveCount(0)
  })

  test('v-model drives the accordion from outside', async ({ visit, press }) => {
    const page = await visit('/guides/customization')
    const expanded = page.getByTestId('customization-expanded')
    await expect(expanded).toHaveText('billing')
    await press(page.getByRole('button', { name: 'Expand all' }))
    await expect(expanded).toHaveText('billing, members, security')
    await expect(page.getByRole('button', { name: 'Security' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    await press(page.getByRole('button', { name: 'Members' }))
    await expect(expanded).toHaveText('billing, security')
    await press(page.getByRole('button', { name: 'Collapse all' }))
    await expect(expanded).toHaveText('none')
    await expect(page.getByRole('button', { name: 'Billing' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
  })
})
