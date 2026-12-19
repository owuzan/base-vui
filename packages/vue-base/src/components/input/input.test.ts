import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { ref } from 'vue'
import * as Field from '../field'
import { Form } from '../form'
import { Input, InputDataAttributes } from '.'

const components = {
  Input,
  FieldRoot: Field.Root,
  FieldLabel: Field.Label,
  FieldError: Field.Error,
}

describe('Input', () => {
  it('renders a native input with passed attributes', async () => {
    await render({
      components,
      template: `<Input aria-label="Search" type="search" placeholder="Find" class="i" />`,
    })
    const input = page.getByRole('searchbox', { name: 'Search' })
    expect(input.element().tagName).toBe('INPUT')
    await expect.element(input).toHaveAttribute('placeholder', 'Find')
    await expect.element(input).toHaveClass('i')
  })

  it('is uncontrolled with defaultValue and emits valueChange', async () => {
    const onValueChange = vi.fn()
    await render({
      components,
      setup: () => ({ onValueChange }),
      template: `<Input aria-label="x" default-value="a" @value-change="onValueChange" />`,
    })
    await userEvent.type(page.getByRole('textbox'), 'b')
    await expect.element(page.getByRole('textbox')).toHaveValue('ab')
    expect(onValueChange).toHaveBeenLastCalledWith(
      'ab',
      expect.objectContaining({ reason: 'none' }),
    )
  })

  it('is controlled with v-model', async () => {
    const value = ref('1')
    await render({
      components,
      setup: () => ({ value }),
      template: `<Input aria-label="x" v-model="value" />`,
    })
    await userEvent.type(page.getByRole('textbox'), '2')
    expect(value.value).toBe('12')
    value.value = ''
    await expect.element(page.getByRole('textbox')).toHaveValue('')
  })

  it('keyboard editing works', async () => {
    await render({ components, template: `<Input aria-label="x" default-value="abc" />` })
    await userEvent.click(page.getByRole('textbox'))
    await userEvent.keyboard('{End}{Backspace}{Backspace}z')
    await expect.element(page.getByRole('textbox')).toHaveValue('az')
  })

  it('standalone only sets data-disabled', async () => {
    await render({ components, template: `<Input aria-label="x" disabled />` })
    const input = page.getByRole('textbox')
    await expect.element(input).toBeDisabled()
    await expect.element(input).toHaveAttribute('data-disabled', '')
    await expect.element(input).not.toHaveAttribute('data-valid')
  })

  it('integrates with Field: label, state attributes and validation', async () => {
    await render({
      components,
      template: `
        <FieldRoot name="q" validation-mode="onBlur">
          <FieldLabel>Query</FieldLabel>
          <Input required />
          <FieldError data-testid="e" />
        </FieldRoot>
        <button>after</button>`,
    })
    const input = page.getByLabelText('Query')
    await expect.element(input).toHaveAttribute('name', 'q')
    await userEvent.click(input)
    await expect.element(input).toHaveAttribute('data-focused', '')
    await userEvent.tab()
    await expect.element(input).toHaveAttribute('data-invalid', '')
    await expect.element(input).toHaveAttribute('data-touched', '')
    await expect.element(page.getByTestId('e')).toBeInTheDocument()
    await userEvent.type(input, 'hello')
    await userEvent.tab()
    await expect.element(input).toHaveAttribute('data-valid', '')
    await expect.element(input).toHaveAttribute('data-dirty', '')
    await expect.element(input).toHaveAttribute('data-filled', '')
  })

  it('disabled Field disables the input', async () => {
    await render({
      components,
      template: `<FieldRoot disabled><FieldLabel>L</FieldLabel><Input /></FieldRoot>`,
    })
    await expect.element(page.getByLabelText('L')).toBeDisabled()
    await userEvent.click(page.getByLabelText('L'), { force: true })
    await expect.element(page.getByLabelText('L')).not.toHaveFocus()
  })

  it('renders as a textarea without slot children', async () => {
    const text = ref('first line')
    await render({
      components,
      setup: () => ({ text }),
      template: `<Input v-model="text" as="textarea" aria-label="Notes" />`,
    })
    const textarea = page.getByRole('textbox', { name: 'Notes' })
    const element = textarea.element() as HTMLTextAreaElement
    expect(element.tagName).toBe('TEXTAREA')
    expect(element.childNodes).toHaveLength(0)
    await expect.element(textarea).toHaveValue('first line')
    await userEvent.fill(textarea, 'a\nb')
    expect(text.value).toBe('a\nb')
  })
})

describe('Input (Base UI parity)', () => {
  it('exports its data attribute map', () => {
    expect(InputDataAttributes).toMatchObject({ valid: 'data-valid', filled: 'data-filled' })
  })

  it('submits under the Input name when Field.Root has none', async () => {
    const onFormSubmit = vi.fn()
    await render({
      components: { ...components, Form },
      setup: () => ({ onFormSubmit }),
      template: `
        <Form @form-submit="onFormSubmit">
          <FieldRoot><FieldLabel>Q</FieldLabel><Input name="q" /></FieldRoot>
          <button type="submit">Go</button>
        </Form>`,
    })
    await userEvent.type(page.getByLabelText('Q'), 'vue')
    await userEvent.click(page.getByRole('button', { name: 'Go' }))
    expect(onFormSubmit).toHaveBeenCalledWith({ q: 'vue' }, expect.anything())
  })
})
