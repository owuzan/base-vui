import { expect, section, test } from './fixtures'

test.describe('Checkbox', () => {
  test('toggles uncontrolled and v-model checkboxes by pointer and label', async ({
    demo,
    press,
  }) => {
    const page = await demo('checkbox')
    const s = section(page, 'Basic')
    const uncontrolled = s.getByRole('checkbox', { name: 'Uncontrolled' })
    await expect(uncontrolled).toBeChecked()
    await press(uncontrolled)
    await expect(uncontrolled).not.toBeChecked()
    await expect(uncontrolled).toHaveAttribute('data-unchecked', '')

    const controlled = s.getByRole('checkbox', { name: /v-model/ })
    await press(controlled)
    await expect(controlled).toBeChecked()
    await expect(s.getByText('v-model: true')).toBeVisible()
    await press(s.getByText('v-model: true'))
    await expect(controlled).not.toBeChecked()
    await expect(s.getByText('v-model: false')).toBeVisible()
  })

  test('Space toggles a focused checkbox', async ({ demo }) => {
    const page = await demo('checkbox')
    const s = section(page, 'Basic')
    const controlled = s.getByRole('checkbox', { name: /v-model/ })
    await controlled.focus()
    await page.keyboard.press(' ')
    await expect(controlled).toBeChecked()
    await page.keyboard.press(' ')
    await expect(controlled).not.toBeChecked()
  })

  test('indeterminate, disabled and readOnly states ignore presses', async ({ demo }) => {
    const page = await demo('checkbox')
    const s = section(page, 'Basic')
    const indeterminate = s.getByRole('checkbox', { name: 'Indeterminate' })
    await expect(indeterminate).toHaveAttribute('aria-checked', 'mixed')
    await expect(indeterminate).toHaveAttribute('data-indeterminate', '')

    const disabled = s.getByRole('checkbox', { name: 'Disabled' })
    await expect(disabled).toHaveAttribute('aria-disabled', 'true')
    await s.getByText('Disabled', { exact: true }).click({ force: true })
    await expect(disabled).not.toBeChecked()

    const readOnly = s.getByRole('checkbox', { name: 'Read only' })
    await expect(readOnly).toHaveAttribute('aria-readonly', 'true')
    await readOnly.click({ force: true })
    await expect(readOnly).toBeChecked()
  })

  test('required checkbox blocks the form until checked, then submits its value', async ({
    demo,
    press,
  }) => {
    const page = await demo('checkbox')
    const s = section(page, 'Field + Form')
    const terms = s.getByRole('checkbox', { name: 'Accept the terms' })
    await press(s.getByRole('button', { name: 'Submit' }))
    await expect(terms).toHaveAttribute('aria-invalid', 'true')
    await expect(terms).toHaveAttribute('data-invalid', '')
    await press(s.getByText('Accept the terms'))
    await expect(terms).toBeChecked()
    await expect(terms).not.toHaveAttribute('data-invalid', '')
    await press(s.getByRole('button', { name: 'Submit' }))
    await expect(s.getByText('"terms": true')).toBeVisible()
  })

  test('native button checkbox is labelled by Field.Label and keeps its indicator mounted', async ({
    demo,
    press,
  }) => {
    const page = await demo('checkbox')
    const s = section(page, 'nativeButton')
    const box = s.getByRole('checkbox', { name: 'Native button checkbox' })
    await expect(box).toHaveJSProperty('tagName', 'BUTTON')
    await press(box)
    await expect(box).toBeChecked()
    await press(s.getByText('Native button checkbox'))
    await expect(box).not.toBeChecked()
  })
})
