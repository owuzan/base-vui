import { afterAll, beforeAll, describe, expect, expectTypeOf, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { defineComponent, h, nextTick, ref, shallowRef } from 'vue'
import * as Field from '.'
import { Form } from '../form'
import { useFieldControl, useFieldLabelable, type FieldControlChangeEventDetails } from '.'

const components = {
  FieldRoot: Field.Root,
  FieldLabel: Field.Label,
  FieldControl: Field.Control,
  FieldDescription: Field.Description,
  FieldError: Field.Error,
  FieldValidity: Field.Validity,
  FieldItem: Field.Item,
  Form,
}

const input = () => page.getByRole('textbox').element() as HTMLInputElement

describe('Field', () => {
  describe('rendering & ARIA', () => {
    it('links label, control and description', async () => {
      await render({
        components,
        template: `
          <FieldRoot data-testid="root">
            <FieldLabel>Email</FieldLabel>
            <FieldControl />
            <FieldDescription>We never share it</FieldDescription>
          </FieldRoot>`,
      })
      const control = page.getByLabelText('Email')
      await expect.element(control).toBeInTheDocument()
      const el = control.element()
      expect(el.tagName).toBe('INPUT')
      const label = page.getByText('Email').element()
      expect(label.tagName).toBe('LABEL')
      expect(label.getAttribute('for')).toBe(el.id)
      expect(el.getAttribute('aria-labelledby')).toBe(label.id)
      const description = page.getByText('We never share it').element()
      expect(description.tagName).toBe('P')
      await expect.element(control).toHaveAttribute('aria-describedby', description.id)
      await expect.element(control).toHaveAccessibleDescription('We never share it')
      expect(page.getByTestId('root').element().tagName).toBe('DIV')
    })

    it('respects explicit ids and the field name', async () => {
      await render({
        components,
        template: `
          <FieldRoot name="email">
            <FieldLabel id="lbl">Email</FieldLabel>
            <FieldControl id="ctl" name="ignored" />
          </FieldRoot>`,
      })
      await expect.element(page.getByLabelText('Email')).toHaveAttribute('id', 'ctl')
      await expect.element(page.getByLabelText('Email')).toHaveAttribute('name', 'email')
      await expect.element(page.getByText('Email')).toHaveAttribute('for', 'ctl')
    })

    it('includes a rendered error in aria-describedby and sets aria-invalid', async () => {
      await render({
        components,
        template: `
          <FieldRoot invalid>
            <FieldLabel>Name</FieldLabel>
            <FieldControl />
            <FieldDescription>Help</FieldDescription>
            <FieldError>Bad name</FieldError>
          </FieldRoot>`,
      })
      const control = page.getByLabelText('Name')
      await expect.element(control).toHaveAttribute('aria-invalid', 'true')
      const ids = control.element().getAttribute('aria-describedby')!.split(' ')
      expect(ids).toContain(page.getByText('Bad name').element().id)
      expect(ids).toContain(page.getByText('Help').element().id)
    })

    it('supports asChild on parts', async () => {
      await render({
        components,
        template: `
          <FieldRoot as-child><section data-testid="root"><FieldControl /></section></FieldRoot>`,
      })
      expect(page.getByTestId('root').element().tagName).toBe('SECTION')
    })
  })

  describe('control value', () => {
    it('is uncontrolled with defaultValue and emits valueChange', async () => {
      const onValueChange = vi.fn()
      await render({
        components,
        setup: () => ({ onValueChange }),
        template: `
          <FieldRoot><FieldControl default-value="a" @value-change="onValueChange" /></FieldRoot>`,
      })
      expect(input().value).toBe('a')
      await userEvent.type(page.getByRole('textbox'), 'b')
      expect(input().value).toBe('ab')
      expect(onValueChange).toHaveBeenLastCalledWith(
        'ab',
        expect.objectContaining({ reason: 'none', event: expect.any(Event) }),
      )
    })

    it('is controlled with v-model', async () => {
      const value = ref('x')
      await render({
        components,
        setup: () => ({ value }),
        template: `<FieldRoot><FieldControl v-model="value" /></FieldRoot>`,
      })
      await userEvent.type(page.getByRole('textbox'), 'y')
      expect(value.value).toBe('xy')
      value.value = 'reset'
      await expect.poll(() => input().value).toBe('reset')
    })

    it('valueChange can cancel the change', async () => {
      const onValueChange = (value: string, details: FieldControlChangeEventDetails) => {
        if (value.includes('!')) details.cancel()
      }
      await render({
        components,
        setup: () => ({ onValueChange }),
        template: `<FieldRoot><FieldControl @value-change="onValueChange" /></FieldRoot>`,
      })
      await userEvent.type(page.getByRole('textbox'), 'a!b')
      expect(input().value).toBe('ab')
    })
  })

  describe('data attributes', () => {
    it('tracks focused, touched, dirty and filled on every part', async () => {
      await render({
        components,
        template: `
          <FieldRoot data-testid="root">
            <FieldLabel>Name</FieldLabel>
            <FieldControl />
            <FieldDescription>Desc</FieldDescription>
          </FieldRoot>
          <button>after</button>`,
      })
      const root = page.getByTestId('root')
      const parts = [
        root,
        page.getByText('Name'),
        page.getByRole('textbox'),
        page.getByText('Desc'),
      ]
      for (const part of parts) {
        await expect.element(part).not.toHaveAttribute('data-focused')
        await expect.element(part).not.toHaveAttribute('data-valid')
        await expect.element(part).not.toHaveAttribute('data-invalid')
      }
      await userEvent.click(page.getByRole('textbox'))
      await expect.element(root).toHaveAttribute('data-focused', '')
      await expect.element(root).not.toHaveAttribute('data-touched')
      await userEvent.keyboard('hi')
      for (const part of parts) {
        await expect.element(part).toHaveAttribute('data-dirty', '')
        await expect.element(part).toHaveAttribute('data-filled', '')
      }
      await userEvent.tab()
      await expect.element(root).not.toHaveAttribute('data-focused')
      await expect.element(root).toHaveAttribute('data-touched', '')
      await userEvent.clear(page.getByRole('textbox'))
      await expect.element(root).not.toHaveAttribute('data-dirty')
      await expect.element(root).not.toHaveAttribute('data-filled')
    })

    it('accepts external dirty and touched', async () => {
      await render({
        components,
        template: `<FieldRoot data-testid="root" dirty touched><FieldControl /></FieldRoot>`,
      })
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-dirty', '')
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-touched', '')
    })

    it('exposes state to the root slot', async () => {
      await render({
        components,
        template: `
          <FieldRoot v-slot="{ filled }"><FieldControl /><span>{{ filled ? 'yes' : 'no' }}</span></FieldRoot>`,
      })
      await expect.element(page.getByText('no')).toBeInTheDocument()
      await userEvent.type(page.getByRole('textbox'), 'a')
      await expect.element(page.getByText('yes')).toBeInTheDocument()
    })
  })

  describe('disabled', () => {
    it('disables the control and sets data-disabled', async () => {
      const disabled = ref(true)
      await render({
        components,
        setup: () => ({ disabled }),
        template: `
          <FieldRoot data-testid="root" :disabled="disabled">
            <FieldLabel>Name</FieldLabel><FieldControl />
          </FieldRoot>`,
      })
      const control = page.getByLabelText('Name')
      await expect.element(control).toBeDisabled()
      await expect.element(control).toHaveAttribute('data-disabled', '')
      await expect.element(page.getByText('Name')).toHaveAttribute('data-disabled', '')
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-disabled', '')
      disabled.value = false
      await expect.element(control).toBeEnabled()
      await expect.element(control).not.toHaveAttribute('data-disabled')
    })

    it('control disabled prop works on its own', async () => {
      await render({ components, template: `<FieldRoot><FieldControl disabled /></FieldRoot>` })
      await expect.element(page.getByRole('textbox')).toBeDisabled()
    })
  })

  describe('validation', () => {
    it('onSubmit (default): validates on submit, then on change', async () => {
      await render({
        components,
        template: `
          <Form>
            <FieldRoot data-testid="root">
              <FieldLabel>Name</FieldLabel>
              <FieldControl required />
              <FieldError data-testid="error" />
            </FieldRoot>
            <button type="submit">Submit</button>
          </Form>`,
      })
      const control = page.getByLabelText('Name')
      await userEvent.click(control)
      await userEvent.tab()
      await expect.element(page.getByTestId('error')).not.toBeInTheDocument()
      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      await expect.element(page.getByTestId('error')).toBeInTheDocument()
      expect(page.getByTestId('error').element().textContent).toBe(input().validationMessage)
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-invalid', '')
      await expect.element(control).toHaveAttribute('data-invalid', '')
      await expect.element(control).toHaveFocus()
      await userEvent.keyboard('a')
      await expect.element(page.getByTestId('error')).not.toBeInTheDocument()
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-valid', '')
      await expect.element(control).not.toHaveAttribute('aria-invalid')
    })

    it('onBlur: validates on blur and clears a resolved valueMissing while typing', async () => {
      await render({
        components,
        template: `
          <FieldRoot validation-mode="onBlur" data-testid="root">
            <FieldControl required type="email" />
            <FieldError data-testid="error" />
          </FieldRoot>
          <button>after</button>`,
      })
      await userEvent.click(page.getByRole('textbox'))
      await userEvent.tab()
      await expect.element(page.getByTestId('error')).toBeInTheDocument()
      await userEvent.type(page.getByRole('textbox'), 'abc')
      await expect.element(page.getByTestId('error')).not.toBeInTheDocument()
      await userEvent.tab()
      await expect.element(page.getByTestId('error')).toBeInTheDocument()
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-invalid', '')
    })

    it('onChange: runs validate on every change with the form values', async () => {
      const validate = vi.fn((value: unknown) => (value === 'bad' ? 'Not allowed' : null))
      await render({
        components,
        setup: () => ({ validate }),
        template: `
          <Form>
            <FieldRoot name="other"><FieldControl default-value="o" /></FieldRoot>
            <FieldRoot name="word" validation-mode="onChange" :validate="validate">
              <FieldLabel>Word</FieldLabel>
              <FieldControl />
              <FieldError data-testid="error" />
            </FieldRoot>
          </Form>`,
      })
      await userEvent.type(page.getByLabelText('Word'), 'bad')
      await expect.element(page.getByTestId('error')).toHaveTextContent('Not allowed')
      expect(validate).toHaveBeenLastCalledWith('bad', { other: 'o', word: 'bad' })
      const word = page.getByLabelText('Word').element() as HTMLInputElement
      expect(word.validity.customError).toBe(true)
      await userEvent.keyboard('{Backspace}')
      await expect.element(page.getByTestId('error')).not.toBeInTheDocument()
      expect(word.validity.valid).toBe(true)
    })

    it('debounces onChange validation', async () => {
      const validate = vi.fn(() => null)
      await render({
        components,
        setup: () => ({ validate }),
        template: `
          <FieldRoot validation-mode="onChange" :validation-debounce-time="200" :validate="validate">
            <FieldControl />
          </FieldRoot>`,
      })
      await userEvent.type(page.getByRole('textbox'), 'abc')
      expect(validate).not.toHaveBeenCalled()
      await expect.poll(() => validate.mock.calls.length).toBe(1)
    })

    it('renders multiple errors as a list', async () => {
      await render({
        components,
        setup: () => ({ validate: () => ['First', 'Second'] }),
        template: `
          <FieldRoot validation-mode="onBlur" :validate="validate">
            <FieldControl /><FieldError data-testid="error" />
          </FieldRoot>`,
      })
      await userEvent.click(page.getByRole('textbox'))
      await userEvent.tab()
      await expect.element(page.getByRole('listitem').first()).toHaveTextContent('First')
      await expect.element(page.getByRole('listitem').nth(1)).toHaveTextContent('Second')
    })

    it('supports async validate', async () => {
      const validate = async (value: unknown) => {
        await new Promise((resolve) => setTimeout(resolve, 20))
        return value === 'taken' ? 'Already taken' : null
      }
      await render({
        components,
        setup: () => ({ validate }),
        template: `
          <FieldRoot validation-mode="onChange" :validate="validate">
            <FieldControl /><FieldError data-testid="error" />
          </FieldRoot>`,
      })
      await userEvent.type(page.getByRole('textbox'), 'taken')
      await expect.element(page.getByTestId('error')).toHaveTextContent('Already taken')
    })

    it('keeps a previous custom error while async validation is pending outside onSubmit mode', async () => {
      let resolve: (value: string | null) => void = () => {}
      const validate = vi.fn(() => new Promise<string | null>((r) => (resolve = r)))
      await render({
        components,
        setup: () => ({ validate }),
        template: `
          <FieldRoot validation-mode="onBlur" :validate="validate" data-testid="root">
            <FieldControl /><FieldError data-testid="error" />
          </FieldRoot>`,
      })
      const root = page.getByTestId('root')
      await userEvent.click(page.getByRole('textbox'))
      await userEvent.tab()
      expect(root.element().hasAttribute('data-valid')).toBe(false)
      expect(root.element().hasAttribute('data-invalid')).toBe(false)
      resolve('Taken')
      await expect.element(page.getByTestId('error')).toHaveTextContent('Taken')
      await userEvent.click(page.getByRole('textbox'))
      await userEvent.tab()
      await expect.element(root).toHaveAttribute('data-invalid', '')
      await expect.element(page.getByTestId('error')).toHaveTextContent('Taken')
      resolve(null)
      await expect.element(page.getByTestId('error')).not.toBeInTheDocument()
      await expect.element(root).toHaveAttribute('data-valid', '')
    })

    it('match shows errors per ValidityState key', async () => {
      await render({
        components,
        template: `
          <FieldRoot validation-mode="onBlur">
            <FieldControl required type="email" />
            <FieldError match="valueMissing">Required</FieldError>
            <FieldError match="typeMismatch">Not an email</FieldError>
            <FieldError :match="true">Always</FieldError>
          </FieldRoot>
          <button>after</button>`,
      })
      await expect.element(page.getByText('Always')).toBeInTheDocument()
      await userEvent.click(page.getByRole('textbox'))
      await userEvent.tab()
      await expect.element(page.getByText('Required')).toBeInTheDocument()
      await expect.element(page.getByText('Not an email')).not.toBeInTheDocument()
      await userEvent.type(page.getByRole('textbox'), 'nope')
      await userEvent.tab()
      await expect.element(page.getByText('Not an email')).toBeInTheDocument()
      await expect.element(page.getByText('Required')).not.toBeInTheDocument()
    })

    it('invalid prop shows the error and data-invalid', async () => {
      await render({
        components,
        template: `
          <FieldRoot invalid data-testid="root"><FieldControl /><FieldError>Server says no</FieldError></FieldRoot>`,
      })
      await expect.element(page.getByText('Server says no')).toBeInTheDocument()
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-invalid', '')
    })

    it('exposes validate() through a template ref', async () => {
      const field = shallowRef<{ validate: () => void; $el?: Element } | null>(null)
      await render({
        components,
        setup: () => ({ field }),
        template: `
          <FieldRoot ref="field"><FieldControl required /><FieldError data-testid="error" /></FieldRoot>`,
      })
      expect(field.value!.$el?.tagName).toBe('DIV')
      await expect.element(page.getByTestId('error')).not.toBeInTheDocument()
      field.value!.validate()
      await expect.element(page.getByTestId('error')).toBeInTheDocument()
    })

    it('Validity exposes the validity data', async () => {
      await render({
        components,
        template: `
          <FieldRoot validation-mode="onBlur">
            <FieldControl required />
            <FieldValidity v-slot="{ validity, error, value }">
              <span data-testid="out">{{ String(validity.valid) }}|{{ validity.valueMissing }}|{{ error ? 'err' : '' }}|{{ value }}</span>
            </FieldValidity>
          </FieldRoot>
          <button>after</button>`,
      })
      await expect.element(page.getByTestId('out')).toHaveTextContent('null|false||')
      await userEvent.click(page.getByRole('textbox'))
      await userEvent.tab()
      await expect.element(page.getByTestId('out')).toHaveTextContent('false|true|err|')
      await userEvent.type(page.getByRole('textbox'), 'v')
      await userEvent.tab()
      await expect.element(page.getByTestId('out')).toHaveTextContent('true|false||v')
    })
  })

  describe('transitions', () => {
    const style = document.createElement('style')
    style.textContent = `
      .fade { transition: opacity 120ms linear; }
      .fade[data-starting-style], .fade[data-ending-style] { opacity: 0; }`
    beforeAll(() => document.head.appendChild(style))
    afterAll(() => style.remove())

    it('Error gets starting and ending style attributes', async () => {
      const invalid = ref(false)
      await render({
        components,
        setup: () => ({ invalid }),
        template: `
          <FieldRoot :invalid="invalid"><FieldControl /><FieldError class="fade" data-testid="error">E</FieldError></FieldRoot>`,
      })
      invalid.value = true
      await nextTick()
      await nextTick()
      expect(page.getByTestId('error').element().hasAttribute('data-starting-style')).toBe(true)
      await expect.element(page.getByTestId('error')).not.toHaveAttribute('data-starting-style')
      invalid.value = false
      await expect.element(page.getByTestId('error')).toHaveAttribute('data-ending-style', '')
      await expect.element(page.getByTestId('error')).not.toBeInTheDocument()
    })
  })

  describe('pointer & keyboard', () => {
    it('clicking the label focuses the control', async () => {
      await render({
        components,
        template: `<FieldRoot><FieldLabel>Name</FieldLabel><FieldControl /></FieldRoot>`,
      })
      await userEvent.click(page.getByText('Name'))
      await expect.element(page.getByRole('textbox')).toHaveFocus()
    })

    it('a non-native label focuses a custom control on click', async () => {
      await render({
        components,
        template: `
          <FieldRoot>
            <FieldLabel as="div" :native-label="false">Custom</FieldLabel>
            <FieldControl as="div" tabindex="0" role="textbox" />
          </FieldRoot>`,
      })
      const label = page.getByText('Custom')
      expect(label.element().hasAttribute('for')).toBe(false)
      await userEvent.click(label)
      await expect.element(page.getByRole('textbox')).toHaveFocus()
      await expect.element(page.getByRole('textbox')).toHaveAccessibleName('Custom')
    })

    it('tabbing out marks the field touched', async () => {
      await render({
        components,
        template: `
          <button>before</button>
          <FieldRoot data-testid="root"><FieldControl /></FieldRoot>
          <button>after</button>`,
      })
      await userEvent.click(page.getByRole('button', { name: 'before' }))
      await userEvent.tab()
      await expect.element(page.getByRole('textbox')).toHaveFocus()
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-focused', '')
      await userEvent.tab()
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-touched', '')
    })
  })

  describe('Item', () => {
    it('gives each item its own label and description', async () => {
      await render({
        components,
        template: `
          <FieldRoot>
            <FieldLabel>Group</FieldLabel>
            <FieldItem data-testid="item-a">
              <FieldControl />
              <FieldLabel>Item A</FieldLabel>
              <FieldDescription>About A</FieldDescription>
            </FieldItem>
            <FieldItem disabled data-testid="item-b">
              <FieldControl />
              <FieldLabel>Item B</FieldLabel>
            </FieldItem>
          </FieldRoot>`,
      })
      await expect.element(page.getByLabelText('Item A')).toHaveAccessibleDescription('About A')
      await expect.element(page.getByLabelText('Item B')).toBeDisabled()
      await expect.element(page.getByTestId('item-b')).toHaveAttribute('data-disabled', '')
      await expect.element(page.getByTestId('item-a')).not.toHaveAttribute('data-disabled')
      expect(page.getByText('Group').element().getAttribute('for')).toBeNull()
    })
  })

  describe('useFieldControl', () => {
    it('integrates a custom control with label, state and validation', async () => {
      const Custom = defineComponent({
        setup() {
          const checked = ref(false)
          const hidden = shallowRef<HTMLInputElement | null>(null)
          const button = shallowRef<HTMLElement | null>(null)
          const field = useFieldControl({
            value: () => checked.value,
            validationElement: hidden,
            focusElement: button,
          })
          return () => [
            h('button', {
              ref: button,
              type: 'button',
              role: 'checkbox',
              'aria-checked': String(checked.value),
              ...field.controlProps.value,
              ...field.stateAttrs.value,
              disabled: field.disabled.value,
              onFocus: field.onFocus,
              onBlur: field.onBlur,
              onClick: () => {
                checked.value = !checked.value
                field.onValueChange()
              },
            }),
            h('input', {
              ref: hidden,
              type: 'checkbox',
              required: true,
              checked: checked.value,
              name: field.name.value,
              tabindex: -1,
              'aria-hidden': 'true',
              style: 'position:absolute;opacity:0;pointer-events:none',
            }),
          ]
        },
      })
      const onFormSubmit = vi.fn()
      await render({
        components: { ...components, Custom },
        setup: () => ({ onFormSubmit }),
        template: `
          <Form @form-submit="onFormSubmit">
            <FieldRoot name="terms" data-testid="root">
              <FieldLabel :native-label="false" as="span">Accept</FieldLabel>
              <Custom />
              <FieldError data-testid="error">Required</FieldError>
            </FieldRoot>
            <button type="submit">Submit</button>
          </Form>`,
      })
      const checkbox = page.getByRole('checkbox', { name: 'Accept' })
      await expect.element(checkbox).toBeInTheDocument()
      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      await expect.element(page.getByTestId('error')).toBeInTheDocument()
      await expect.element(checkbox).toHaveFocus()
      await expect.element(checkbox).toHaveAttribute('aria-invalid', 'true')
      expect(onFormSubmit).not.toHaveBeenCalled()
      await userEvent.click(checkbox)
      await expect.element(page.getByTestId('error')).not.toBeInTheDocument()
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-filled', '')
      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      expect(onFormSubmit).toHaveBeenCalledWith({ terms: true }, expect.anything())
    })

    it('useFieldLabelable connects items without registering a value', async () => {
      const Item = defineComponent({
        setup() {
          const { id, ariaProps } = useFieldLabelable()
          return () => h('input', { id: id.value, type: 'checkbox', ...ariaProps.value })
        },
      })
      await render({
        components: { ...components, Item },
        template: `
          <FieldRoot data-testid="root">
            <FieldItem><Item /><FieldLabel>One</FieldLabel></FieldItem>
          </FieldRoot>`,
      })
      await expect.element(page.getByRole('checkbox', { name: 'One' })).toBeInTheDocument()
      await userEvent.click(page.getByText('One'))
      await expect.element(page.getByRole('checkbox')).toBeChecked()
      await expect.element(page.getByTestId('root')).not.toHaveAttribute('data-dirty')
    })

    it('works standalone without Field.Root', async () => {
      const Standalone = defineComponent({
        setup() {
          const field = useFieldControl({ value: () => '', disabled: true, name: 'n' })
          return () =>
            h('input', {
              ...field.controlProps.value,
              ...field.stateAttrs.value,
              name: field.name.value,
            })
        },
      })
      await render(Standalone)
      await expect.element(page.getByRole('textbox')).toHaveAttribute('data-disabled', '')
      await expect.element(page.getByRole('textbox')).toHaveAttribute('name', 'n')
      await expect.element(page.getByRole('textbox')).not.toHaveAttribute('aria-describedby')
    })
  })

  it('throws when a part is used outside Field.Root', async () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    await expect(render(Field.Label)).rejects.toThrow(/Field.Root/)
    spy.mockRestore()
  })
})

describe('Field (Base UI parity)', () => {
  it('uses the control name when Field.Root has none', async () => {
    const onFormSubmit = vi.fn()
    await render({
      components,
      setup: () => ({ onFormSubmit, errors: { nick: 'Taken' } }),
      template: `
        <Form :errors="errors" @form-submit="onFormSubmit">
          <FieldRoot><FieldLabel>Nick</FieldLabel><FieldControl name="nick" default-value="x" /><FieldError data-testid="e" /></FieldRoot>
          <button type="submit">Submit</button>
        </Form>`,
    })
    await expect.element(page.getByTestId('e')).toHaveTextContent('Taken')
    await userEvent.type(page.getByLabelText('Nick'), 'y')
    await expect.element(page.getByTestId('e')).not.toBeInTheDocument()
    await userEvent.click(page.getByRole('button', { name: 'Submit' }))
    expect(onFormSubmit).toHaveBeenCalledWith({ nick: 'xy' }, expect.anything())
  })

  it('a disabled field drops computed validity and hides its error', async () => {
    const disabled = ref(false)
    await render({
      components,
      setup: () => ({ disabled, validate: () => 'Bad' }),
      template: `
        <FieldRoot :disabled="disabled" :validate="validate" validation-mode="onBlur" data-testid="root">
          <FieldLabel>Name</FieldLabel><FieldControl /><FieldError data-testid="e" />
        </FieldRoot>`,
    })
    await userEvent.click(page.getByLabelText('Name'))
    await userEvent.tab()
    await expect.element(page.getByTestId('e')).toHaveTextContent('Bad')
    await expect.element(page.getByTestId('root')).toHaveAttribute('data-invalid', '')
    disabled.value = true
    await expect.element(page.getByTestId('e')).not.toBeInTheDocument()
    await expect.element(page.getByTestId('root')).not.toHaveAttribute('data-invalid')
    await expect.element(page.getByTestId('root')).not.toHaveAttribute('data-valid')
    expect(input().getAttribute('aria-invalid')).toBeNull()
  })

  it('an Error with a specific match ignores Form errors', async () => {
    await render({
      components,
      setup: () => ({ errors: { a: 'Server error' } }),
      template: `
        <Form :errors="errors">
          <FieldRoot name="a">
            <FieldControl aria-label="a" required />
            <FieldError match="valueMissing" data-testid="missing">Required</FieldError>
            <FieldError data-testid="any" />
          </FieldRoot>
        </Form>`,
    })
    await expect.element(page.getByTestId('any')).toHaveTextContent('Server error')
    await expect.element(page.getByTestId('missing')).not.toBeInTheDocument()
  })

  describe('transitions', () => {
    const style = document.createElement('style')
    style.textContent = `.fade { transition: opacity 150ms linear; }
      .fade[data-ending-style], .fade[data-starting-style] { opacity: 0; }`
    beforeAll(() => document.head.appendChild(style))
    afterAll(() => style.remove())

    it('Error keeps its last message while the exit transition runs', async () => {
      const errors = ref<Record<string, string>>({ a: 'Server error' })
      await render({
        components,
        setup: () => ({ errors }),
        template: `
          <Form :errors="errors">
            <FieldRoot name="a"><FieldControl aria-label="a" /><FieldError class="fade" data-testid="e" /></FieldRoot>
          </Form>`,
      })
      await expect.element(page.getByTestId('e')).toHaveTextContent('Server error')
      errors.value = {}
      await expect.element(page.getByTestId('e')).toHaveAttribute('data-ending-style', '')
      expect(page.getByTestId('e').element().textContent).toContain('Server error')
      await expect.element(page.getByTestId('e')).not.toBeInTheDocument()
    })
  })

  it('Validity reports transitionStatus as the field turns invalid and valid again', async () => {
    const statuses: unknown[] = []
    await render({
      components,
      setup: () => ({
        record: (s: unknown) => {
          if (statuses[statuses.length - 1] !== s) statuses.push(s)
          return ''
        },
        validate: (v: unknown) => (String(v).length < 2 ? 'Too short' : null),
      }),
      template: `
        <FieldRoot :validate="validate" validation-mode="onChange">
          <FieldControl aria-label="n" />
          <FieldValidity v-slot="{ transitionStatus }">{{ record(transitionStatus) }}</FieldValidity>
        </FieldRoot>`,
    })
    await userEvent.type(page.getByLabelText('n'), 'a')
    await expect.poll(() => statuses).toEqual(['starting', 'idle'])
    await userEvent.type(page.getByLabelText('n'), 'b')
    await expect.poll(() => statuses).toEqual(['starting', 'idle', 'ending', undefined])
  })

  it('Label reflects a disabled Field.Item', async () => {
    await render({
      components,
      template: `
        <FieldRoot>
          <FieldItem disabled><FieldLabel data-testid="label">Item</FieldLabel></FieldItem>
        </FieldRoot>`,
    })
    await expect.element(page.getByTestId('label')).toHaveAttribute('data-disabled', '')
  })

  it('exports Base UI data attribute maps', () => {
    expect(Field.FieldRootDataAttributes.invalid).toBe('data-invalid')
    expect(Field.FieldControlDataAttributes.focused).toBe('data-focused')
    expect(Field.FieldErrorDataAttributes.endingStyle).toBe('data-ending-style')
    expect(Field.FieldItemDataAttributes.disabled).toBe('data-disabled')
  })

  it('FieldValidityState is the Validity render state, as in Base UI', () => {
    expectTypeOf<Field.FieldValidityState>().toEqualTypeOf<{
      validity: Field.FieldValidityFlags
      errors: string[]
      error: string
      value: unknown
      initialValue: unknown
      transitionStatus: 'starting' | 'ending' | 'idle' | undefined
    }>()
  })
})
