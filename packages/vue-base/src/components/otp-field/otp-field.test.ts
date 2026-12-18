import { describe, expect, expectTypeOf, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { ref } from 'vue'
import * as OTPField from '.'
import type {
  OTPFieldChangeEventDetails,
  OTPFieldChangeReason,
  OTPFieldCompleteEventDetails,
  OTPFieldCompleteReason,
  OTPFieldInvalidEventDetails,
  OTPFieldInvalidReason,
  OTPFieldRootChangeEventDetails,
  OTPFieldRootChangeEventReason,
  OTPFieldRootCompleteEventDetails,
  OTPFieldRootCompleteEventReason,
  OTPFieldRootInvalidEventDetails,
  OTPFieldRootInvalidEventReason,
  OTPFieldRootValidationType,
  OTPFieldSeparatorState,
} from '../../index'
import * as Field from '../field'
import { Form } from '../form'
import * as Dialog from '../dialog'
import { DirectionProvider } from '../direction-provider'

const components = {
  OTPFieldRoot: OTPField.Root,
  OTPFieldInput: OTPField.Input,
  OTPFieldSeparator: OTPField.Separator,
  FieldRoot: Field.Root,
  FieldLabel: Field.Label,
  FieldError: Field.Error,
  FieldDescription: Field.Description,
  Form,
  DialogRoot: Dialog.Root,
  DialogTrigger: Dialog.Trigger,
  DialogPortal: Dialog.Portal,
  DialogPopup: Dialog.Popup,
  DirectionProvider,
}

const slots = (n = 4) =>
  Array.from({ length: n }, (_, i) => `<OTPFieldInput data-testid="i${i}" />`).join('')
const input = (i: number) => page.getByTestId(`i${i}`)
const el = (i: number) => input(i).element() as HTMLInputElement

describe('OTPField', () => {
  it('renders one input per slot with ids, autocomplete and inputmode', async () => {
    await render({
      components,
      template: `<OTPFieldRoot id="code" :length="4" data-testid="root">${slots(2)}<OTPFieldSeparator data-testid="sep" />${slots(4).slice(slots(2).length)}</OTPFieldRoot>`,
    })
    expect(el(0).id).toBe('code')
    expect(el(1).id).toBe('code-2')
    expect(el(3).id).toBe('code-4')
    expect(el(0).getAttribute('autocomplete')).toBe('one-time-code')
    expect(el(1).getAttribute('autocomplete')).toBe('off')
    expect(el(0).getAttribute('inputmode')).toBe('numeric')
    expect(el(0).type).toBe('text')
    await expect.element(page.getByTestId('sep')).toHaveAttribute('role', 'separator')
    await expect.element(page.getByTestId('root')).not.toHaveAttribute('data-complete')
  })

  it('types characters, advances focus and emits change and complete', async () => {
    const onValueChange = vi.fn()
    const onValueComplete = vi.fn()
    const value = ref('')
    await render({
      components,
      setup: () => ({ value, onValueChange, onValueComplete }),
      template: `<OTPFieldRoot v-model="value" :length="4" data-testid="root" @value-change="onValueChange" @value-complete="onValueComplete">${slots()}</OTPFieldRoot>`,
    })
    await userEvent.click(input(0))
    await userEvent.keyboard('12')
    await expect.poll(() => value.value).toBe('12')
    await expect.poll(() => document.activeElement).toBe(el(2))
    await expect.element(input(0)).toHaveAttribute('data-filled', '')
    await expect.element(input(2)).not.toHaveAttribute('data-filled')
    expect(onValueChange).toHaveBeenLastCalledWith(
      '12',
      expect.objectContaining({ reason: 'input-change' }),
    )
    await userEvent.keyboard('34')
    await expect.poll(() => value.value).toBe('1234')
    expect(onValueComplete).toHaveBeenCalledTimes(1)
    expect(onValueComplete).toHaveBeenCalledWith('1234', expect.objectContaining({}))
    await expect.element(page.getByTestId('root')).toHaveAttribute('data-complete', '')
  })

  it('rejects characters that do not match validationType', async () => {
    const onValueInvalid = vi.fn()
    const value = ref('')
    await render({
      components,
      setup: () => ({ value, onValueInvalid }),
      template: `<OTPFieldRoot v-model="value" :length="4" @value-invalid="onValueInvalid">${slots()}</OTPFieldRoot>`,
    })
    await userEvent.click(input(0))
    await userEvent.keyboard('a1')
    await expect.poll(() => value.value).toBe('1')
    expect(onValueInvalid).toHaveBeenCalledWith('a', expect.objectContaining({}))
  })

  it('supports alphanumeric validation with normalizeValue', async () => {
    const value = ref('')
    await render({
      components,
      setup: () => ({ value, upper: (v: string) => v.toUpperCase() }),
      template: `<OTPFieldRoot v-model="value" :length="3" validation-type="alphanumeric" :normalize-value="upper">${slots(3)}</OTPFieldRoot>`,
    })
    expect(el(0).getAttribute('inputmode')).toBe('text')
    await userEvent.click(input(0))
    await userEvent.keyboard('a1b')
    await expect.poll(() => value.value).toBe('A1B')
  })

  it('pastes a full code from any slot', async () => {
    const onValueChange = vi.fn()
    const value = ref('')
    await render({
      components,
      setup: () => ({ value, onValueChange }),
      template: `<OTPFieldRoot v-model="value" :length="4" @value-change="onValueChange">${slots()}</OTPFieldRoot>`,
    })
    const data = new DataTransfer()
    data.setData('text/plain', '98 76')
    el(0).focus()
    el(0).dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true }))
    await expect.poll(() => value.value).toBe('9876')
    expect(onValueChange).toHaveBeenLastCalledWith(
      '9876',
      expect.objectContaining({ reason: 'input-paste' }),
    )
  })

  it('handles Backspace, Delete and arrow keys', async () => {
    const value = ref('123')
    await render({
      components,
      setup: () => ({ value }),
      template: `<OTPFieldRoot v-model="value" :length="4">${slots()}</OTPFieldRoot>`,
    })
    await userEvent.click(input(3))
    await userEvent.keyboard('{Backspace}')
    await expect.poll(() => value.value).toBe('12')
    await expect.poll(() => document.activeElement).toBe(el(2))
    await userEvent.keyboard('{ArrowLeft}')
    await expect.poll(() => document.activeElement).toBe(el(1))
    await userEvent.keyboard('{Delete}')
    await expect.poll(() => value.value).toBe('1')
    await userEvent.keyboard('{Home}')
    await expect.poll(() => document.activeElement).toBe(el(0))
    await userEvent.keyboard('{End}')
    await expect.poll(() => document.activeElement).toBe(el(1))
  })

  it('redirects focus to the first empty slot', async () => {
    await render({
      components,
      template: `<OTPFieldRoot default-value="1" :length="4">${slots()}</OTPFieldRoot>`,
    })
    await userEvent.click(input(3))
    await expect.poll(() => document.activeElement).toBe(el(1))
  })

  it('respects disabled, readOnly and mask', async () => {
    const value = ref('1')
    await render({
      components,
      setup: () => ({ value }),
      template: `
        <OTPFieldRoot v-model="value" :length="2" read-only mask data-testid="root">${slots(2)}</OTPFieldRoot>
        <OTPFieldRoot :length="2" disabled data-testid="disabled"><OTPFieldInput data-testid="d" /></OTPFieldRoot>`,
    })
    expect(el(0).type).toBe('password')
    await expect.element(page.getByTestId('root')).toHaveAttribute('data-readonly', '')
    await userEvent.click(input(1))
    await userEvent.keyboard('2{Backspace}')
    expect(value.value).toBe('1')
    await expect.element(page.getByTestId('disabled')).toHaveAttribute('data-disabled', '')
    await expect.element(page.getByTestId('d')).toBeDisabled()
  })

  it('submits through Form and Field, validates required and auto submits', async () => {
    const onFormSubmit = vi.fn()
    await render({
      components,
      setup: () => ({ onFormSubmit }),
      template: `
        <Form @form-submit="onFormSubmit">
          <FieldRoot name="code" data-testid="field">
            <FieldLabel>Code</FieldLabel>
            <OTPFieldRoot :length="3" required auto-submit data-testid="root">${slots(3)}</OTPFieldRoot>
            <FieldError data-testid="error" />
          </FieldRoot>
          <button type="submit">Submit</button>
        </Form>`,
    })
    await expect
      .element(page.getByRole('textbox', { name: 'Code' }).first())
      .toBe(input(0).element())
    await expect.element(page.getByRole('group', { name: 'Code' })).toBeInTheDocument()
    await userEvent.click(page.getByRole('button', { name: 'Submit' }))
    expect(onFormSubmit).not.toHaveBeenCalled()
    await expect.poll(() => document.activeElement).toBe(el(0))
    await expect.element(page.getByTestId('root')).toHaveAttribute('data-invalid', '')
    await userEvent.keyboard('123')
    await expect.poll(() => onFormSubmit.mock.calls.length).toBe(1)
    expect(onFormSubmit.mock.calls[0]![0]).toEqual({ code: '123' })
    await expect.element(page.getByTestId('root')).toHaveAttribute('data-dirty', '')
    await expect.element(page.getByTestId('root')).toHaveAttribute('data-filled', '')
  })

  it('throws when Input is used outside Root', async () => {
    await expect(render(OTPField.Input)).rejects.toThrow(/OTPField.Root/)
  })

  describe('Base UI parity', () => {
    const hidden = () => document.querySelector('input[aria-hidden="true"]') as HTMLInputElement

    it('normalizes default and controlled values', async () => {
      const value = ref('a1b2c3')
      await render({
        components,
        setup: () => ({ value, upper: (v: string) => v.toUpperCase() }),
        template: `
          <OTPFieldRoot v-model="value" :length="2" data-testid="a">${slots(2)}</OTPFieldRoot>
          <OTPFieldRoot default-value="xy z" :length="3" validation-type="alpha" :normalize-value="upper" data-testid="b"><OTPFieldInput data-testid="b0" /></OTPFieldRoot>`,
      })
      expect(el(0).value).toBe('1')
      expect(el(1).value).toBe('2')
      expect((page.getByTestId('b0').element() as HTMLInputElement).value).toBe('X')
    })

    it('renders the hidden validation input like Base UI', async () => {
      await render({
        components,
        template: `<OTPFieldRoot id="otp" :length="4" read-only required form="f">${slots()}</OTPFieldRoot>`,
      })
      const h = hidden()
      expect(h.type).toBe('text')
      expect(h.id).toBe('otp-hidden-input')
      expect(h.getAttribute('autocomplete')).toBe('one-time-code')
      expect(h.getAttribute('inputmode')).toBe('numeric')
      expect(h.minLength).toBe(4)
      expect(h.maxLength).toBe(4)
      expect(h.pattern).toBe('\\d{4}')
      expect(h.readOnly).toBe(true)
      expect(h.required).toBe(true)
      expect(h.getAttribute('form')).toBe('f')
    })

    it('applies autofill on the hidden input and focuses the last filled slot', async () => {
      const onValueChange = vi.fn()
      await render({
        components,
        setup: () => ({ onValueChange }),
        template: `<OTPFieldRoot :length="4" @value-change="onValueChange">${slots()}</OTPFieldRoot>`,
      })
      const h = hidden()
      h.value = '4 3 2'
      h.dispatchEvent(new Event('change', { bubbles: true }))
      await expect.poll(() => el(2).value).toBe('2')
      expect(onValueChange).toHaveBeenLastCalledWith(
        '432',
        expect.objectContaining({ reason: 'input-change' }),
      )
      await expect.poll(() => document.activeElement).toBe(el(2))
    })

    it('renders slot attributes, a roving tab stop and slot aria-labels', async () => {
      await render({
        components,
        template: `<OTPFieldRoot :length="3" default-value="1" aria-label="Code">
          <OTPFieldInput data-testid="i0" aria-label="ignored" />
          <OTPFieldInput data-testid="i1" aria-label="Digit 2" />
          <OTPFieldInput data-testid="i2" />
        </OTPFieldRoot>`,
      })
      expect(el(0).maxLength).toBe(3)
      expect(el(1).hasAttribute('maxlength')).toBe(false)
      expect(el(0).getAttribute('enterkeyhint')).toBe('next')
      expect(el(2).getAttribute('enterkeyhint')).toBe('done')
      expect(el(0).pattern).toBe('\\d{1}')
      expect(el(0).hasAttribute('aria-label')).toBe(false)
      expect(el(1).getAttribute('aria-label')).toBe('Digit 2')
      expect([0, 1, 2].map((i) => el(i).tabIndex)).toEqual([-1, 0, -1])
      await expect.element(page.getByRole('group', { name: 'Code' })).toBeInTheDocument()
    })

    it('describes the group with Field.Description and marks it focused and filled', async () => {
      await render({
        components,
        template: `
          <FieldRoot>
            <FieldLabel>Code</FieldLabel>
            <OTPFieldRoot :length="2" data-testid="root">${slots(2)}</OTPFieldRoot>
            <FieldDescription data-testid="desc">Sent by SMS</FieldDescription>
          </FieldRoot>`,
      })
      const root = page.getByTestId('root')
      const descId = page.getByTestId('desc').element().id
      await expect.element(root).toHaveAttribute('aria-describedby', descId)
      await userEvent.click(input(0))
      await expect.element(root).toHaveAttribute('data-focused', '')
      await userEvent.keyboard('7')
      await expect.element(root).toHaveAttribute('data-filled', '')
      await userEvent.tab()
      await expect.element(root).not.toHaveAttribute('data-focused')
    })

    it('supports Ctrl+Backspace, vertical arrows, boundary arrows and RTL', async () => {
      const value = ref('123')
      await render({
        components,
        setup: () => ({ value }),
        template: `<DirectionProvider direction="rtl"><OTPFieldRoot v-model="value" :length="4">${slots()}</OTPFieldRoot></DirectionProvider>`,
      })
      await userEvent.click(input(1))
      await userEvent.keyboard('{ArrowLeft}')
      await expect.poll(() => document.activeElement).toBe(el(2))
      await userEvent.keyboard('{ArrowUp}')
      await expect.poll(() => document.activeElement).toBe(el(0))
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(() => document.activeElement).toBe(el(3))
      await userEvent.keyboard('{Control>}{ArrowRight}{/Control}')
      await expect.poll(() => document.activeElement).toBe(el(0))
      await userEvent.keyboard('{Control>}{Backspace}{/Control}')
      await expect.poll(() => value.value).toBe('')
    })

    it('advances without a change when the same character is typed over a slot', async () => {
      const onValueChange = vi.fn()
      await render({
        components,
        setup: () => ({ onValueChange }),
        template: `<OTPFieldRoot default-value="12" :length="4" @value-change="onValueChange">${slots()}</OTPFieldRoot>`,
      })
      await userEvent.click(input(0))
      await userEvent.keyboard('1')
      await expect.poll(() => document.activeElement).toBe(el(1))
      expect(onValueChange).not.toHaveBeenCalled()
    })

    it('pastes from the focused slot onwards and reports overflow as invalid', async () => {
      const value = ref('12')
      const onValueInvalid = vi.fn()
      await render({
        components,
        setup: () => ({ value, onValueInvalid }),
        template: `<OTPFieldRoot v-model="value" :length="4" @value-invalid="onValueInvalid">${slots()}</OTPFieldRoot>`,
      })
      const data = new DataTransfer()
      data.setData('text/plain', '98765')
      el(1).dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true }))
      await expect.poll(() => value.value).toBe('1987')
      expect(onValueInvalid).toHaveBeenCalledWith(
        '98765',
        expect.objectContaining({ reason: 'input-paste' }),
      )
    })

    it('completes again when a complete value is pasted while complete', async () => {
      const onValueComplete = vi.fn()
      await render({
        components,
        setup: () => ({ onValueComplete }),
        template: `<OTPFieldRoot default-value="1234" :length="4" @value-complete="onValueComplete">${slots()}</OTPFieldRoot>`,
      })
      const data = new DataTransfer()
      data.setData('text/plain', '1234')
      el(0).dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true }))
      await expect.poll(() => onValueComplete.mock.calls.length).toBe(1)
      expect(onValueComplete).toHaveBeenCalledWith(
        '1234',
        expect.objectContaining({ reason: 'input-paste' }),
      )
    })

    it('auto submits the form referenced by the form prop', async () => {
      const onSubmit = vi.fn((event: Event) => event.preventDefault())
      await render({
        components,
        setup: () => ({ onSubmit }),
        template: `
          <form id="outer" @submit="onSubmit"></form>
          <OTPFieldRoot :length="2" form="outer" auto-submit>${slots(2)}</OTPFieldRoot>`,
      })
      await userEvent.click(input(0))
      await userEvent.keyboard('12')
      await expect.poll(() => onSubmit.mock.calls.length).toBe(1)
    })

    it('exposes the hidden input and data attribute names', async () => {
      const root = ref<{ input: HTMLInputElement | null } | null>(null)
      await render({
        components,
        setup: () => ({ root }),
        template: `<OTPFieldRoot ref="root" name="otp" :length="2">${slots(2)}</OTPFieldRoot>`,
      })
      await expect.poll(() => root.value?.input?.name).toBe('otp')
      expect(OTPField.OTPFieldRootDataAttributes.complete).toBe('data-complete')
      expect(OTPField.OTPFieldInputDataAttributes.filled).toBe('data-filled')
      expect(OTPField.OTPFieldSeparatorDataAttributes.orientation).toBe('data-orientation')
    })

    it('works inside a modal Dialog and lets Escape close it', async () => {
      const value = ref('')
      await render({
        components,
        setup: () => ({ value }),
        template: `
          <DialogRoot>
            <DialogTrigger>Open</DialogTrigger>
            <DialogPortal>
              <DialogPopup data-testid="popup">
                <OTPFieldRoot v-model="value" :length="3">${slots(3)}</OTPFieldRoot>
              </DialogPopup>
            </DialogPortal>
          </DialogRoot>`,
      })
      await userEvent.click(page.getByRole('button', { name: 'Open' }))
      await expect.element(page.getByTestId('popup')).toBeVisible()
      await userEvent.click(input(0))
      await userEvent.keyboard('123{ArrowLeft}')
      await expect.poll(() => value.value).toBe('123')
      await expect.element(page.getByTestId('popup')).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
    })
  })
})

describe('OTPField types', () => {
  it('exports the Base UI event, validation and separator state type names', () => {
    expectTypeOf<OTPFieldRootChangeEventReason>().toEqualTypeOf<OTPFieldChangeReason>()
    expectTypeOf<OTPFieldRootChangeEventDetails>().toEqualTypeOf<OTPFieldChangeEventDetails>()
    expectTypeOf<OTPFieldRootCompleteEventReason>().toEqualTypeOf<OTPFieldCompleteReason>()
    expectTypeOf<OTPFieldRootCompleteEventDetails>().toEqualTypeOf<OTPFieldCompleteEventDetails>()
    expectTypeOf<OTPFieldRootInvalidEventReason>().toEqualTypeOf<OTPFieldInvalidReason>()
    expectTypeOf<OTPFieldRootInvalidEventDetails>().toEqualTypeOf<OTPFieldInvalidEventDetails>()
    expectTypeOf<OTPFieldRootValidationType>().toEqualTypeOf<
      'numeric' | 'alpha' | 'alphanumeric' | 'none'
    >()
    expectTypeOf<OTPFieldSeparatorState>().toEqualTypeOf<{
      orientation: 'horizontal' | 'vertical'
    }>()
  })
})
