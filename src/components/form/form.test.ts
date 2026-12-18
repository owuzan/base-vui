import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { ref, shallowRef } from 'vue'
import * as Field from '../field'
import { Form } from '.'

const components = {
  Form,
  FieldRoot: Field.Root,
  FieldLabel: Field.Label,
  FieldControl: Field.Control,
  FieldError: Field.Error,
}

const twoFields = `
  <FieldRoot name="first" data-testid="first">
    <FieldLabel>First</FieldLabel><FieldControl required /><FieldError data-testid="first-error" />
  </FieldRoot>
  <FieldRoot name="second" data-testid="second">
    <FieldLabel>Second</FieldLabel><FieldControl required /><FieldError data-testid="second-error" />
  </FieldRoot>
  <button type="submit">Submit</button>`

describe('Form', () => {
  it('renders a novalidate form and passes attributes through', async () => {
    await render({
      components,
      template: `<Form aria-label="Profile" class="f"><button type="submit">Submit</button></Form>`,
    })
    const form = page.getByRole('form', { name: 'Profile' })
    expect(form.element().tagName).toBe('FORM')
    await expect.element(form).toHaveAttribute('novalidate')
    await expect.element(form).toHaveClass('f')
  })

  it('blocks submit and focuses the first invalid field', async () => {
    const onFormSubmit = vi.fn()
    const onSubmit = vi.fn((e: Event) => e.preventDefault())
    await render({
      components,
      setup: () => ({ onFormSubmit, onSubmit }),
      template: `<Form @form-submit="onFormSubmit" @submit="onSubmit">${twoFields}</Form>`,
    })
    await userEvent.click(page.getByRole('button', { name: 'Submit' }))
    await expect.element(page.getByTestId('first-error')).toBeInTheDocument()
    await expect.element(page.getByTestId('second-error')).toBeInTheDocument()
    await expect.element(page.getByLabelText('First')).toHaveFocus()
    expect(onFormSubmit).not.toHaveBeenCalled()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits values with formSubmit and prevents the native submit', async () => {
    const onFormSubmit = vi.fn()
    await render({
      components,
      setup: () => ({ onFormSubmit }),
      template: `<Form @form-submit="onFormSubmit">${twoFields}</Form>`,
    })
    await userEvent.type(page.getByLabelText('First'), 'a')
    await userEvent.type(page.getByLabelText('Second'), 'b')
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => onFormSubmit.mock.calls.length).toBe(1)
    const [values, details] = onFormSubmit.mock.calls[0]
    expect(values).toEqual({ first: 'a', second: 'b' })
    expect(details.reason).toBe('none')
    expect((details.event as Event).defaultPrevented).toBe(true)
  })

  it('calls the submit listener before formSubmit, which then prevents the native submit', async () => {
    const order: string[] = []
    const onSubmit = vi.fn((e: Event) => {
      order.push('submit')
      return e.defaultPrevented
    })
    const onFormSubmit = vi.fn(() => order.push('formSubmit'))
    await render({
      components,
      setup: () => ({ onSubmit, onFormSubmit }),
      template: `<Form @submit="onSubmit" @form-submit="onFormSubmit"><FieldRoot name="a"><FieldControl /></FieldRoot><button type="submit">Go</button></Form>`,
    })
    await userEvent.click(page.getByRole('button', { name: 'Go' }))
    expect(order).toEqual(['submit', 'formSubmit'])
    expect(onSubmit.mock.results[0].value).toBe(false)
  })

  it('does not hold the submit for async validation; the error shows once it resolves', async () => {
    const onFormSubmit = vi.fn()
    let resolve: (value: string | null) => void = () => {}
    const validate = vi.fn(() => new Promise<string | null>((r) => (resolve = r)))
    await render({
      components,
      setup: () => ({ onFormSubmit, validate }),
      template: `
        <Form @form-submit="onFormSubmit">
          <FieldRoot name="user" :validate="validate" data-testid="field">
            <FieldLabel>User</FieldLabel><FieldControl /><FieldError data-testid="user-error" />
          </FieldRoot>
          <button type="submit">Submit</button>
        </Form>`,
    })
    await userEvent.type(page.getByLabelText('User'), 'bob')
    await userEvent.click(page.getByRole('button', { name: 'Submit' }))
    expect(validate).toHaveBeenCalledTimes(1)
    expect(onFormSubmit).toHaveBeenCalledTimes(1)
    expect(onFormSubmit.mock.calls[0][0]).toEqual({ user: 'bob' })
    resolve('bob is taken')
    await expect.element(page.getByTestId('user-error')).toHaveTextContent('bob is taken')
    await expect.element(page.getByTestId('field')).toHaveAttribute('data-invalid', '')

    await userEvent.click(page.getByRole('button', { name: 'Submit' }))
    expect(onFormSubmit).toHaveBeenCalledTimes(2)
    await expect.element(page.getByTestId('user-error')).not.toBeInTheDocument()
  })

  it('lets the native submit through while async validation is pending', async () => {
    const onSubmit = vi.fn((e: Event) => {
      const prevented = e.defaultPrevented
      e.preventDefault()
      return prevented
    })
    await render({
      components,
      setup: () => ({
        onSubmit,
        validate: () => new Promise((resolve) => setTimeout(() => resolve('Taken'), 30)),
      }),
      template: `<Form @submit="onSubmit"><FieldRoot name="a" :validate="validate"><FieldControl /><FieldError data-testid="error" /></FieldRoot><button type="submit">Go</button></Form>`,
    })
    await userEvent.click(page.getByRole('button', { name: 'Go' }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit.mock.results[0].value).toBe(false)
    await expect.element(page.getByTestId('error')).toHaveTextContent('Taken')
  })

  it('lets the native submit through without a formSubmit listener', async () => {
    const onSubmit = vi.fn((e: Event) => {
      const prevented = e.defaultPrevented
      e.preventDefault()
      return prevented
    })
    await render({
      components,
      setup: () => ({ onSubmit }),
      template: `<Form @submit="onSubmit"><FieldRoot name="a"><FieldControl /></FieldRoot><button type="submit">Go</button></Form>`,
    })
    await userEvent.click(page.getByRole('button', { name: 'Go' }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit.mock.results[0].value).toBe(false)
  })

  it('revalidates on change after a submit attempt', async () => {
    await render({
      components,
      setup: () => ({ validate: (v: unknown) => (String(v).length < 3 ? 'Too short' : null) }),
      template: `
        <Form>
          <FieldRoot :validate="validate"><FieldLabel>Name</FieldLabel><FieldControl /><FieldError data-testid="e" /></FieldRoot>
          <button type="submit">Submit</button>
        </Form>`,
    })
    await userEvent.type(page.getByLabelText('Name'), 'ab')
    await expect.element(page.getByTestId('e')).not.toBeInTheDocument()
    await userEvent.click(page.getByRole('button', { name: 'Submit' }))
    await expect.element(page.getByTestId('e')).toHaveTextContent('Too short')
    await userEvent.keyboard('{End}c')
    await expect.element(page.getByTestId('e')).not.toBeInTheDocument()
    await userEvent.keyboard('{Backspace}')
    await expect.element(page.getByTestId('e')).toHaveTextContent('Too short')
  })

  it('validationMode applies to fields, and a field can override it', async () => {
    await render({
      components,
      template: `
        <Form validation-mode="onChange">
          <FieldRoot :validate="v => v === 'x' ? 'No x' : null"><FieldLabel>A</FieldLabel><FieldControl /><FieldError data-testid="a" /></FieldRoot>
          <FieldRoot validation-mode="onBlur" :validate="v => v === 'x' ? 'No x' : null"><FieldLabel>B</FieldLabel><FieldControl /><FieldError data-testid="b" /></FieldRoot>
        </Form>`,
    })
    await userEvent.type(page.getByLabelText('A'), 'x')
    await expect.element(page.getByTestId('a')).toBeInTheDocument()
    await userEvent.type(page.getByLabelText('B'), 'x')
    await expect.element(page.getByTestId('b')).not.toBeInTheDocument()
    await userEvent.tab()
    await expect.element(page.getByTestId('b')).toBeInTheDocument()
  })

  it('shows external errors and clears them when the field changes', async () => {
    const errors = ref<Record<string, string | string[]>>({ first: 'Taken', second: ['X', 'Y'] })
    await render({
      components,
      setup: () => ({ errors }),
      template: `<Form :errors="errors">${twoFields}</Form>`,
    })
    await expect.element(page.getByTestId('first-error')).toHaveTextContent('Taken')
    await expect.element(page.getByTestId('first')).toHaveAttribute('data-invalid', '')
    await expect.element(page.getByLabelText('First')).toHaveAttribute('aria-invalid', 'true')
    await expect.element(page.getByTestId('second-error')).toHaveTextContent('XY')
    await userEvent.type(page.getByLabelText('First'), 'a')
    await expect.element(page.getByTestId('first-error')).not.toBeInTheDocument()
    await expect.element(page.getByTestId('second-error')).toBeInTheDocument()
    errors.value = { first: 'Again' }
    await expect.element(page.getByTestId('first-error')).toHaveTextContent('Again')
    await expect.element(page.getByTestId('second-error')).not.toBeInTheDocument()
  })

  it('focuses the first field with new external errors after submit', async () => {
    const errors = ref<Record<string, string>>({})
    const onFormSubmit = () => {
      errors.value = { second: 'Server error' }
    }
    await render({
      components,
      setup: () => ({ errors, onFormSubmit }),
      template: `
        <Form :errors="errors" @form-submit="onFormSubmit">
          <FieldRoot name="first"><FieldLabel>First</FieldLabel><FieldControl /></FieldRoot>
          <FieldRoot name="second"><FieldLabel>Second</FieldLabel><FieldControl /><FieldError data-testid="e" /></FieldRoot>
          <button type="submit">Submit</button>
        </Form>`,
    })
    await userEvent.click(page.getByRole('button', { name: 'Submit' }))
    await expect.element(page.getByTestId('e')).toHaveTextContent('Server error')
    await expect.element(page.getByLabelText('Second')).toHaveFocus()
  })

  it('exposes validate(fieldName?); the form element is the ref $el', async () => {
    const form = shallowRef<{ validate: (name?: string) => void; $el?: Element } | null>(null)
    await render({
      components,
      setup: () => ({ form }),
      template: `<Form ref="form">${twoFields}</Form>`,
    })
    expect(form.value!.$el?.tagName).toBe('FORM')
    form.value!.validate('second')
    await expect.element(page.getByTestId('second-error')).toBeInTheDocument()
    await expect.element(page.getByTestId('first-error')).not.toBeInTheDocument()
    form.value!.validate()
    await expect.element(page.getByTestId('first-error')).toBeInTheDocument()
  })

  it('unregisters fields that unmount', async () => {
    const show = ref(true)
    const onFormSubmit = vi.fn()
    await render({
      components,
      setup: () => ({ show, onFormSubmit }),
      template: `
        <Form @form-submit="onFormSubmit">
          <FieldRoot v-if="show" name="gone"><FieldControl required /></FieldRoot>
          <FieldRoot name="kept"><FieldControl default-value="k" /></FieldRoot>
          <button type="submit">Submit</button>
        </Form>`,
    })
    show.value = false
    await expect.poll(() => document.querySelectorAll('input').length).toBe(1)
    await userEvent.click(page.getByRole('button', { name: 'Submit' }))
    expect(onFormSubmit).toHaveBeenCalledWith({ kept: 'k' }, expect.anything())
  })
})

describe('Form (Base UI parity)', () => {
  it('selects the text of the first invalid input it focuses', async () => {
    await render({
      components,
      setup: () => ({ validate: (v: unknown) => (String(v).length < 5 ? 'Too short' : null) }),
      template: `
        <Form>
          <FieldRoot name="a" :validate="validate"><FieldLabel>A</FieldLabel><FieldControl default-value="abc" /></FieldRoot>
          <button type="submit">Submit</button>
        </Form>`,
    })
    await userEvent.click(page.getByRole('button', { name: 'Submit' }))
    const input = page.getByLabelText('A').element() as HTMLInputElement
    await expect.element(page.getByLabelText('A')).toHaveFocus()
    expect([input.selectionStart, input.selectionEnd]).toEqual([0, 3])
  })

  it('a disabled field with a failing validate does not block submit', async () => {
    const onFormSubmit = vi.fn()
    await render({
      components,
      setup: () => ({ onFormSubmit, validate: () => 'Bad' }),
      template: `
        <Form @form-submit="onFormSubmit">
          <FieldRoot name="a" disabled :validate="validate"><FieldControl aria-label="a" /></FieldRoot>
          <button type="submit">Submit</button>
        </Form>`,
    })
    await userEvent.click(page.getByRole('button', { name: 'Submit' }))
    expect(onFormSubmit).toHaveBeenCalledTimes(1)
  })
})
