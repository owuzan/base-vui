import type { Page } from '@playwright/test'
import { expect, test } from '../fixtures'

const example = (page: Page, id: string) =>
  page.locator('section.example', { has: page.locator(`#${id}`) })

test.describe('Number Field page', () => {
  test('server HTML has the page content and no portaled cursor', async ({ request }) => {
    const html = await (await request.get('/components/number-field')).text()
    expect(html).toContain('<h1 class="doc-title">Number Field</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).toContain('aria-roledescription="Number field"')
    expect(html).not.toMatch(/<span[^>]*class="number-field-scrub-cursor"/)
    expect(html).not.toContain('role="dialog"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('hero steps with the buttons', async ({ visit, press }) => {
    const page = await visit('/components/number-field')
    const input = page.getByRole('textbox', { name: 'Amount' })
    await expect(input).toHaveValue('100')
    await press(page.getByRole('button', { name: 'Increase' }).first())
    await expect(input).toHaveValue('101')
  })

  test('controlled: steps commit at once, typing commits on blur', async ({ visit, press }) => {
    const page = await visit('/components/number-field')
    const demo = example(page, 'controlled')
    await press(demo.getByRole('button', { name: 'Increase' }))
    await expect(page.getByTestId('seats')).toHaveText('6')
    await expect(page.getByTestId('billed')).toHaveText('6')
    const input = demo.getByRole('textbox', { name: 'Seats' })
    await input.fill('12')
    await expect(page.getByTestId('seats')).toHaveText('12')
    await expect(page.getByTestId('billed')).toHaveText('6')
    await input.blur()
    await expect(page.getByTestId('billed')).toHaveText('12')
  })

  test('formatting follows the locale and format', async ({ visit, press }) => {
    const page = await visit('/components/number-field')
    const euro = page.getByRole('textbox', { name: 'Price (German locale)' })
    await expect(euro).toHaveValue('19,90\u00a0€')
    const discount = page.getByRole('textbox', { name: 'Discount' })
    await expect(discount).toHaveValue('15%')
    const discountField = example(page, 'formatting').locator('.number-field', { has: discount })
    await press(discountField.getByRole('button', { name: 'Increase' }))
    await expect(discount).toHaveValue('20%')
  })

  test('keyboard steps use step, large step, small step and the limits', async ({
    visit,
    hasTouch,
  }) => {
    test.skip(hasTouch, 'keyboard flow')
    const page = await visit('/components/number-field')
    const input = page.getByRole('textbox', { name: 'Rate limit (requests per minute)' })
    const limit = page.getByTestId('limit')
    await input.focus()
    await page.keyboard.press('ArrowUp')
    await expect(limit).toHaveText('105')
    await page.keyboard.press('Shift+ArrowUp')
    await expect(limit).toHaveText('150')
    await page.keyboard.press('Alt+ArrowDown')
    await expect(limit).toHaveText('149')
    await page.keyboard.press('End')
    await expect(limit).toHaveText('1000')
    await page.keyboard.press('Home')
    await expect(limit).toHaveText('0')
    await expect(example(page, 'steps').getByRole('button', { name: 'Decrease' })).toBeDisabled()
  })

  test('read-only and disabled fields', async ({ visit }) => {
    const page = await visit('/components/number-field')
    const demo = example(page, 'states')
    await expect(demo.getByRole('textbox', { name: 'vCPUs on your plan' })).toHaveAttribute(
      'readonly',
      '',
    )
    await expect(demo.getByRole('textbox', { name: 'Replicas' })).toBeDisabled()
    await expect(demo.getByRole('button', { name: 'Increase' }).first()).toHaveAttribute(
      'aria-disabled',
      'true',
    )
    await expect(demo.getByRole('button', { name: 'Increase' }).last()).toBeDisabled()
  })

  test('form validation: missing, out of range, then submitted', async ({ visit, press }) => {
    const page = await visit('/components/number-field')
    const demo = example(page, 'field')
    const input = demo.getByRole('textbox', { name: 'Instances' })
    const submit = demo.getByRole('button', { name: 'Deploy' })
    await press(submit)
    const error = demo.locator('.field-error')
    await expect(error).toHaveText('Enter how many instances to run.')
    await expect(input).toBeFocused()
    await input.fill('12')
    await press(submit)
    await expect(error).toHaveText('Your plan allows up to 10 instances.')
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await input.fill('4')
    await press(submit)
    await expect(page.getByTestId('instances')).toHaveText('4')
    await expect(error).toHaveCount(0)
  })

  test('inside a dialog: arrows step the value and Escape closes the dialog', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/number-field')
    const trigger = page.getByRole('button', { name: 'Edit memory limit' })
    await press(trigger)
    const dialog = page.getByRole('dialog', { name: 'Memory limit' })
    const input = dialog.getByRole('textbox', { name: 'Memory' })
    await expect(input).toHaveValue('512 MB')
    await press(dialog.getByRole('button', { name: 'Increase' }))
    await expect(input).toHaveValue('640 MB')
    await press(dialog.getByRole('button', { name: 'Save' }))
    await expect(dialog).toBeHidden()
    await expect(page.getByTestId('memory')).toHaveText('640 MB')

    if (hasTouch) return
    await press(trigger)
    await input.focus()
    await page.keyboard.press('ArrowUp')
    await expect(input).toHaveValue('768 MB')
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(page.getByTestId('memory')).toHaveText('640 MB')
  })
})
