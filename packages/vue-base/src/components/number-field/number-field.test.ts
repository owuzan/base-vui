import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { createSSRApp, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import * as NumberField from '.'
import type {
  NumberFieldChangeEventDetails,
  NumberFieldChangeReason,
  NumberFieldCommitEventDetails,
  NumberFieldRootChangeEventDetails,
  NumberFieldRootChangeEventReason,
  NumberFieldRootCommitEventDetails,
  NumberFieldRootCommitEventReason,
  NumberFieldDecrementState,
  NumberFieldGroupState,
  NumberFieldIncrementState,
  NumberFieldInputState,
  NumberFieldRootState,
  NumberFieldScrubAreaCursorState,
  NumberFieldScrubAreaState,
} from '../../index'
import * as Field from '../field'
import * as Fieldset from '../fieldset'
import { Form } from '../form'

const components = {
  NumberFieldRoot: NumberField.Root,
  NumberFieldGroup: NumberField.Group,
  NumberFieldInput: NumberField.Input,
  NumberFieldIncrement: NumberField.Increment,
  NumberFieldDecrement: NumberField.Decrement,
  NumberFieldScrubArea: NumberField.ScrubArea,
  NumberFieldScrubAreaCursor: NumberField.ScrubAreaCursor,
  FieldRoot: Field.Root,
  FieldLabel: Field.Label,
  FieldDescription: Field.Description,
  FieldError: Field.Error,
  FieldsetRoot: Fieldset.Root,
  Form,
}

const parts = `
  <NumberFieldGroup data-testid="group">
    <NumberFieldDecrement>-</NumberFieldDecrement>
    <NumberFieldInput aria-label="Amount" />
    <NumberFieldIncrement>+</NumberFieldIncrement>
  </NumberFieldGroup>`

const input = () => page.getByRole('textbox')
const inputEl = () => input().element() as HTMLInputElement
const increment = () => page.getByRole('button', { name: 'Increase' })
const decrement = () => page.getByRole('button', { name: 'Decrease' })

function pointer(el: EventTarget, type: string, init: PointerEventInit = {}) {
  el.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      button: 0,
      pointerType: 'mouse',
      isPrimary: true,
      ...init,
    }),
  )
}

async function renderField(rootAttrs = '', setup: () => Record<string, unknown> = () => ({})) {
  return render({
    components,
    setup,
    template: `<NumberFieldRoot data-testid="root" ${rootAttrs}>${parts}</NumberFieldRoot>`,
  })
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('NumberField', () => {
  describe('rendering & ARIA', () => {
    it('renders a text input, a group and stepper buttons', async () => {
      await renderField(':default-value="5" :min="0"')
      const el = inputEl()
      expect(el.type).toBe('text')
      expect(el.value).toBe('5')
      expect(el.getAttribute('aria-roledescription')).toBe('Number field')
      expect(el.getAttribute('inputmode')).toBe('numeric')
      expect(el.getAttribute('autocomplete')).toBe('off')
      expect(el.getAttribute('spellcheck')).toBe('false')
      await expect.element(page.getByRole('group')).toBeInTheDocument()
      for (const button of [increment(), decrement()]) {
        expect(button.element().tagName).toBe('BUTTON')
        expect(button.element().getAttribute('type')).toBe('button')
        expect(button.element().getAttribute('tabindex')).toBe('-1')
        expect(button.element().getAttribute('aria-controls')).toBe(el.id)
      }
      expect(page.getByTestId('root').element().tagName).toBe('DIV')
    })

    it('uses inputmode decimal or text on iOS depending on min', async () => {
      vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15',
      )
      await render({
        components,
        template: `
          <NumberFieldRoot :min="0"><NumberFieldInput data-testid="a" /></NumberFieldRoot>
          <NumberFieldRoot><NumberFieldInput data-testid="b" /></NumberFieldRoot>`,
      })
      expect(page.getByTestId('a').element().getAttribute('inputmode')).toBe('decimal')
      expect(page.getByTestId('b').element().getAttribute('inputmode')).toBe('text')
    })

    it('renders a hidden number input for forms with name, min, max and step', async () => {
      await renderField('name="qty" :default-value="3" :min="1" :max="9" :step="2"')
      const hidden = document.querySelector('input[type="number"]') as HTMLInputElement
      expect(hidden.name).toBe('qty')
      expect(hidden.value).toBe('3')
      expect(hidden.min).toBe('1')
      expect(hidden.max).toBe('9')
      expect(hidden.step).toBe('2')
      expect(hidden.getAttribute('aria-hidden')).toBe('true')
      expect(hidden.tabIndex).toBe(-1)
    })

    it('renders the hidden input after the root, pinned and zero-size without a name', async () => {
      await render({
        components,
        template: `
          <NumberFieldRoot data-testid="named" name="qty">${parts}</NumberFieldRoot>
          <NumberFieldRoot data-testid="unnamed" required>${parts}</NumberFieldRoot>`,
      })
      const named = page.getByTestId('named').element()
      const unnamed = page.getByTestId('unnamed').element()
      expect(named.querySelector('input[type="number"]')).toBeNull()
      const namedHidden = named.nextElementSibling as HTMLInputElement
      const unnamedHidden = unnamed.nextElementSibling as HTMLInputElement
      expect(namedHidden.type).toBe('number')
      expect(namedHidden.name).toBe('qty')
      expect(namedHidden.style.position).toBe('absolute')
      expect(namedHidden.style.width).toBe('1px')
      expect(unnamedHidden.type).toBe('number')
      expect(unnamedHidden.style.position).toBe('fixed')
      expect(unnamedHidden.style.width).toBe('0px')
      expect(unnamedHidden.style.height).toBe('0px')
      unnamedHidden.checkValidity()
      expect(unnamedHidden.style.width).toBe('1px')
      expect(unnamedHidden.style.height).toBe('1px')
    })

    it('supports asChild on parts', async () => {
      await render({
        components,
        template: `
          <NumberFieldRoot :default-value="1">
            <NumberFieldInput as-child><input aria-label="x" class="custom" /></NumberFieldInput>
            <NumberFieldIncrement :native-button="false" as="span">+</NumberFieldIncrement>
          </NumberFieldRoot>`,
      })
      expect(inputEl().className).toBe('custom')
      expect(inputEl().value).toBe('1')
      const inc = increment().element()
      expect(inc.tagName).toBe('SPAN')
      expect(inc.getAttribute('role')).toBe('button')
    })
  })

  describe('state', () => {
    it('increments and decrements uncontrolled with change and commit events', async () => {
      const onValueChange = vi.fn()
      const onValueCommitted = vi.fn()
      await renderField(
        ':default-value="5" @value-change="onValueChange" @value-committed="onValueCommitted"',
        () => ({ onValueChange, onValueCommitted }),
      )
      await userEvent.click(increment())
      await expect.element(input()).toHaveValue('6')
      expect(onValueChange).toHaveBeenLastCalledWith(
        6,
        expect.objectContaining({ reason: 'increment-press', direction: 1 }),
      )
      expect(onValueCommitted).toHaveBeenLastCalledWith(
        6,
        expect.objectContaining({ reason: 'increment-press' }),
      )
      await userEvent.click(decrement())
      await userEvent.click(decrement())
      await expect.element(input()).toHaveValue('4')
      expect(onValueChange).toHaveBeenLastCalledWith(
        4,
        expect.objectContaining({ reason: 'decrement-press', direction: -1 }),
      )
      expect(onValueCommitted).toHaveBeenCalledTimes(3)
    })

    it('supports v-model and follows external changes', async () => {
      const value = ref<number | null>(10)
      await renderField('v-model="value"', () => ({ value }))
      await userEvent.click(increment())
      expect(value.value).toBe(11)
      value.value = 42
      await expect.element(input()).toHaveValue('42')
      value.value = null
      await expect.element(input()).toHaveValue('')
    })

    it('does not commit on blur after an external change without interaction', async () => {
      const value = ref<number | null>(1)
      const onCommit = vi.fn()
      await renderField('v-model="value" @value-committed="onCommit"', () => ({ value, onCommit }))
      value.value = 5
      await expect.element(input()).toHaveValue('5')
      inputEl().focus()
      inputEl().blur()
      value.value = null
      await expect.element(input()).toHaveValue('')
      inputEl().focus()
      inputEl().blur()
      expect(onCommit).not.toHaveBeenCalled()
    })

    it('commits on blur after a typed edit back to the committed value', async () => {
      const onCommit = vi.fn()
      await renderField(':default-value="5" @value-committed="onCommit"', () => ({ onCommit }))
      await userEvent.click(input())
      await userEvent.keyboard('{Backspace}5')
      inputEl().blur()
      expect(onCommit).toHaveBeenCalledTimes(1)
      expect(onCommit.mock.calls[0]![0]).toBe(5)
      expect(onCommit.mock.calls[0]![1].reason).toBe('input-blur')
    })

    it('stays unchanged when controlled and the parent ignores updates', async () => {
      await renderField(':model-value="3"')
      await userEvent.click(increment())
      await expect.element(input()).toHaveValue('3')
    })

    it('can cancel a change from valueChange', async () => {
      const onValueChange = vi.fn((_: number, details: { cancel: () => void }) => details.cancel())
      await renderField(':default-value="1" @value-change="onValueChange"', () => ({
        onValueChange,
      }))
      await userEvent.click(increment())
      expect(onValueChange).toHaveBeenCalled()
      await expect.element(input()).toHaveValue('1')
    })

    it('starts from 0 (or min) when empty', async () => {
      await renderField(':min="3"')
      await userEvent.click(increment())
      await expect.element(input()).toHaveValue('3')
    })

    it('clamps to min/max and disables the buttons at the limits', async () => {
      await renderField(':default-value="9" :min="8" :max="10" :step="5"')
      await userEvent.click(increment())
      await expect.element(input()).toHaveValue('10')
      await expect.element(increment()).toBeDisabled()
      await expect.element(increment()).toHaveAttribute('data-disabled', '')
      await userEvent.click(decrement())
      await expect.element(input()).toHaveValue('8')
      await expect.element(decrement()).toBeDisabled()
      await expect.element(increment()).not.toBeDisabled()
    })

    it('snaps to the step with snapOnStep', async () => {
      await renderField(':default-value="2.5" :step="1" snap-on-step')
      await userEvent.click(increment())
      await expect.element(input()).toHaveValue('3')
      await userEvent.click(decrement())
      await userEvent.click(decrement())
      await expect.element(input()).toHaveValue('1')
    })

    it('removes floating point errors', async () => {
      await renderField(':default-value="0.1" :step="0.2"')
      await userEvent.click(increment())
      await expect.element(input()).toHaveValue('0.3')
    })
  })

  describe('format & locale', () => {
    it('formats with Intl.NumberFormat options and parses typed values', async () => {
      const onValueChange = vi.fn()
      await renderField(
        ':default-value="1234.5" locale="en-US" :format="{ style: \'currency\', currency: \'USD\' }" @value-change="onValueChange"',
        () => ({ onValueChange }),
      )
      await expect.element(input()).toHaveValue('$1,234.50')
      await userEvent.clear(input())
      await userEvent.type(input(), '$2,000.25')
      expect(onValueChange).toHaveBeenLastCalledWith(
        2000.25,
        expect.objectContaining({ reason: 'input-change' }),
      )
      await userEvent.tab()
      await expect.element(input()).toHaveValue('$2,000.25')
    })

    it('uses locale separators', async () => {
      const value = ref<number | null>(1234.5)
      await renderField('v-model="value" locale="de-DE"', () => ({ value }))
      await expect.element(input()).toHaveValue('1.234,5')
      await userEvent.clear(input())
      await userEvent.type(input(), '9.876,25')
      expect(value.value).toBe(9876.25)
    })

    it('handles percentages', async () => {
      const value = ref<number | null>(0.5)
      await renderField('v-model="value" :format="{ style: \'percent\' }" :step="0.01"', () => ({
        value,
      }))
      await expect.element(input()).toHaveValue('50%')
      await userEvent.click(increment())
      await expect.element(input()).toHaveValue('51%')
      await userEvent.clear(input())
      await userEvent.type(input(), '20')
      await userEvent.tab()
      expect(value.value).toBe(0.2)
      await expect.element(input()).toHaveValue('20%')
    })

    it('does not reformat while typing when format and locale are inline literals', async () => {
      const value = ref<number | null>(null)
      await renderField(
        'v-model="value" :locale="[\'en-US\']" :format="{ style: \'currency\', currency: \'USD\' }"',
        () => ({ value }),
      )
      await userEvent.type(input(), '12')
      await expect.element(input()).toHaveValue('12')
      expect(value.value).toBe(12)
      await userEvent.clear(input())
      await userEvent.type(input(), '-1234.5')
      await expect.element(input()).toHaveValue('-1234.5')
      expect(value.value).toBe(-1234.5)
      await userEvent.tab()
      await expect.element(input()).toHaveValue('-$1,234.50')
    })

    it('reformats when format or locale content changes', async () => {
      const value = ref<number | null>(1234.5)
      const currency = ref('USD')
      const locale = ref('en-US')
      await renderField(
        'v-model="value" :locale="locale" :format="{ style: \'currency\', currency }"',
        () => ({ value, currency, locale }),
      )
      await expect.element(input()).toHaveValue('$1,234.50')
      currency.value = 'EUR'
      await expect.element(input()).toHaveValue('€1,234.50')
      locale.value = 'de-DE'
      await expect.element(input()).toHaveValue('1.234,50\u00A0€')
    })
  })

  describe('typing', () => {
    it('updates on input, clamps and formats on blur, then commits', async () => {
      const onValueChange = vi.fn()
      const onValueCommitted = vi.fn()
      await render({
        components,
        setup: () => ({ onValueChange, onValueCommitted }),
        template: `
          <NumberFieldRoot :min="0" :max="100" @value-change="onValueChange" @value-committed="onValueCommitted">
            <NumberFieldInput aria-label="Amount" />
          </NumberFieldRoot>
          <button>after</button>`,
      })
      await userEvent.type(input(), '1500')
      expect(onValueChange).toHaveBeenLastCalledWith(
        100,
        expect.objectContaining({ reason: 'input-change' }),
      )
      await expect.element(input()).toHaveValue('1500')
      expect(onValueCommitted).not.toHaveBeenCalled()
      await userEvent.tab()
      await expect.element(input()).toHaveValue('100')
      expect(onValueChange).toHaveBeenLastCalledWith(
        100,
        expect.objectContaining({ reason: 'input-blur' }),
      )
      expect(onValueCommitted).toHaveBeenCalledExactlyOnceWith(
        100,
        expect.objectContaining({ reason: 'input-blur' }),
      )
    })

    it('keeps out of range values with allowOutOfRange', async () => {
      await renderField(':max="10" allow-out-of-range')
      await userEvent.type(input(), '50')
      await userEvent.tab()
      await expect.element(input()).toHaveValue('50')
    })

    it('clears to null', async () => {
      const value = ref<number | null>(4)
      const onValueChange = vi.fn()
      await renderField('v-model="value" @value-change="onValueChange"', () => ({
        value,
        onValueChange,
      }))
      await userEvent.clear(input())
      expect(value.value).toBeNull()
      expect(onValueChange).toHaveBeenLastCalledWith(
        null,
        expect.objectContaining({ reason: 'input-clear' }),
      )
    })

    it('blocks characters that are not part of a number', async () => {
      await renderField()
      await userEvent.type(input(), '1a2b-')
      await expect.element(input()).toHaveValue('12-')
    })

    it('reverts unparsable text on blur', async () => {
      await renderField(':default-value="7"')
      await userEvent.click(input())
      inputEl().select()
      await userEvent.keyboard('-')
      await expect.element(input()).toHaveValue('-')
      await userEvent.tab()
      await expect.element(input()).toHaveValue('7')
    })

    it('leaves Enter to the browser and commits on blur', async () => {
      const onValueCommitted = vi.fn()
      await renderField(':max="5" @value-committed="onValueCommitted"', () => ({
        onValueCommitted,
      }))
      await userEvent.type(input(), '9{Enter}')
      await expect.element(input()).toHaveValue('9')
      expect(onValueCommitted).not.toHaveBeenCalled()
      await userEvent.tab()
      await expect.element(input()).toHaveValue('5')
      expect(onValueCommitted).toHaveBeenCalledExactlyOnceWith(
        5,
        expect.objectContaining({ reason: 'input-blur' }),
      )
    })
  })

  describe('keyboard', () => {
    it('steps with arrows and modifiers, pages, Home and End', async () => {
      const onValueCommitted = vi.fn()
      await renderField(
        ':default-value="50" :min="0" :max="200" :small-step="0.5" :large-step="20" @value-committed="onValueCommitted"',
        () => ({ onValueCommitted }),
      )
      await userEvent.click(input())
      await userEvent.keyboard('{ArrowUp}')
      await expect.element(input()).toHaveValue('51')
      expect(onValueCommitted).toHaveBeenLastCalledWith(
        51,
        expect.objectContaining({ reason: 'keyboard' }),
      )
      await userEvent.keyboard('{ArrowDown}{ArrowDown}')
      await expect.element(input()).toHaveValue('49')
      await userEvent.keyboard('{Shift>}{ArrowUp}{/Shift}')
      await expect.element(input()).toHaveValue('69')
      await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}')
      await expect.element(input()).toHaveValue('68.5')
      await userEvent.keyboard('{PageUp}{PageDown}')
      await expect.element(input()).toHaveValue('68.5')
      await userEvent.keyboard('{End}')
      await expect.element(input()).toHaveValue('200')
      await userEvent.keyboard('{Home}')
      await expect.element(input()).toHaveValue('0')
    })

    it('leaves Ctrl/Cmd shortcuts, Alt characters and IME composition keys to the browser', async () => {
      const onValueChange = vi.fn()
      await renderField(
        ':default-value="5" :min="0" :max="10" @value-change="onValueChange"',
        () => ({
          onValueChange,
        }),
      )
      const keydown = (init: KeyboardEventInit, keyCode?: number) => {
        const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init })
        if (keyCode != null) Object.defineProperty(event, 'keyCode', { value: keyCode })
        inputEl().dispatchEvent(event)
        return event.defaultPrevented
      }
      expect(keydown({ key: 'ArrowUp', ctrlKey: true })).toBe(false)
      expect(keydown({ key: 'ArrowDown', metaKey: true })).toBe(false)
      expect(keydown({ key: 'End', ctrlKey: true })).toBe(false)
      expect(keydown({ key: 'a', altKey: true })).toBe(false)
      expect(keydown({ key: 'ArrowUp' }, 229)).toBe(false)
      expect(onValueChange).not.toHaveBeenCalled()
      await expect.element(input()).toHaveValue('5')
      expect(keydown({ key: 'a' })).toBe(true)
      expect(keydown({ key: 'ArrowUp', altKey: true })).toBe(true)
      await expect.element(input()).toHaveValue('5.1')
    })

    it('ignores Home/End without min/max', async () => {
      await renderField(':default-value="3"')
      await userEvent.click(input())
      await userEvent.keyboard('{Home}')
      await expect.element(input()).toHaveValue('3')
    })
  })

  describe('pointer', () => {
    it('auto-repeats while a stepper button is held and commits once on release', async () => {
      const onValueCommitted = vi.fn()
      await renderField(':default-value="0" @value-committed="onValueCommitted"', () => ({
        onValueCommitted,
      }))
      const button = increment().element()
      pointer(button, 'pointerdown')
      await expect.element(input()).toHaveFocus()
      await expect.element(input()).toHaveValue('1')
      await expect.poll(() => Number(inputEl().value), { timeout: 2000 }).toBeGreaterThan(3)
      pointer(document.body, 'pointerup')
      const released = Number(inputEl().value)
      await new Promise((resolve) => setTimeout(resolve, 200))
      expect(Number(inputEl().value)).toBe(released)
      expect(onValueCommitted).toHaveBeenCalledExactlyOnceWith(
        released,
        expect.objectContaining({ reason: 'increment-press' }),
      )
    })

    it('scrubs the value by dragging the scrub area', async () => {
      const onValueChange = vi.fn()
      const onValueCommitted = vi.fn()
      await render({
        components,
        setup: () => ({ onValueChange, onValueCommitted }),
        template: `
          <NumberFieldRoot data-testid="root" :default-value="10" @value-change="onValueChange" @value-committed="onValueCommitted">
            <NumberFieldScrubArea data-testid="scrub" :pixel-sensitivity="4"><label>Amount</label></NumberFieldScrubArea>
            <NumberFieldInput aria-label="Amount" />
          </NumberFieldRoot>`,
      })
      const scrub = page.getByTestId('scrub').element()
      expect(scrub.tagName).toBe('SPAN')
      pointer(scrub, 'pointerdown', { clientX: 100, clientY: 100 })
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-scrubbing', '')
      await expect.element(page.getByTestId('scrub')).toHaveAttribute('data-scrubbing', '')
      pointer(document, 'pointermove', { clientX: 112, clientY: 100 })
      await expect.element(input()).toHaveValue('13')
      expect(onValueChange).toHaveBeenLastCalledWith(
        13,
        expect.objectContaining({ reason: 'scrub' }),
      )
      pointer(document, 'pointermove', { clientX: 104, clientY: 100 })
      await expect.element(input()).toHaveValue('11')
      pointer(document, 'pointerup', { clientX: 104, clientY: 100 })
      await expect.element(page.getByTestId('root')).not.toHaveAttribute('data-scrubbing')
      expect(onValueCommitted).toHaveBeenCalledExactlyOnceWith(
        11,
        expect.objectContaining({ reason: 'scrub' }),
      )
    })

    it('scrubs vertically (up increases)', async () => {
      await render({
        components,
        template: `
          <NumberFieldRoot :default-value="0">
            <NumberFieldScrubArea data-testid="scrub" direction="vertical">S</NumberFieldScrubArea>
            <NumberFieldInput aria-label="Amount" />
          </NumberFieldRoot>`,
      })
      const scrub = page.getByTestId('scrub').element()
      pointer(scrub, 'pointerdown', { clientX: 50, clientY: 50 })
      pointer(document, 'pointermove', { clientX: 50, clientY: 40 })
      pointer(document, 'pointerup')
      await expect.element(input()).toHaveValue('5')
    })

    it('renders the virtual cursor while scrubbing with pointer lock', async () => {
      vi.spyOn(HTMLElement.prototype, 'requestPointerLock').mockImplementation(() =>
        Promise.resolve(),
      )
      await render({
        components,
        template: `
          <NumberFieldRoot :default-value="0">
            <NumberFieldScrubArea data-testid="scrub">
              S<NumberFieldScrubAreaCursor data-testid="cursor">c</NumberFieldScrubAreaCursor>
            </NumberFieldScrubArea>
            <NumberFieldInput aria-label="Amount" />
          </NumberFieldRoot>`,
      })
      await expect.element(page.getByTestId('cursor')).not.toBeInTheDocument()
      pointer(page.getByTestId('scrub').element(), 'pointerdown', { clientX: 30, clientY: 40 })
      await expect.element(page.getByTestId('cursor')).toBeInTheDocument()
      const cursor = page.getByTestId('cursor').element() as HTMLElement
      expect(cursor.parentElement).toBe(document.body)
      expect(cursor.style.position).toBe('fixed')
      expect(cursor.style.transform).toBe('translate3d(30px, 40px, 0px)')
      expect(cursor.hasAttribute('data-scrubbing')).toBe(true)
      pointer(document, 'pointermove', { clientX: 50, clientY: 40 })
      await expect.poll(() => cursor.style.transform).toBe('translate3d(50px, 40px, 0px)')
      pointer(document, 'pointerup')
      await expect.element(page.getByTestId('cursor')).not.toBeInTheDocument()
    })

    it('hides the cursor when pointer lock is denied', async () => {
      vi.spyOn(HTMLElement.prototype, 'requestPointerLock').mockImplementation(() =>
        Promise.reject(new Error('denied')),
      )
      await render({
        components,
        template: `
          <NumberFieldRoot data-testid="root">
            <NumberFieldScrubArea data-testid="scrub">
              S<NumberFieldScrubAreaCursor data-testid="cursor">c</NumberFieldScrubAreaCursor>
            </NumberFieldScrubArea>
            <NumberFieldInput aria-label="Amount" />
          </NumberFieldRoot>`,
      })
      pointer(page.getByTestId('scrub').element(), 'pointerdown')
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-scrubbing', '')
      await expect.element(page.getByTestId('cursor')).not.toBeInTheDocument()
      pointer(document, 'pointerup')
    })

    it('scrubs with the mouse wheel only when allowed and focused', async () => {
      const onValueChange = vi.fn()
      await renderField(
        ':default-value="5" allow-wheel-scrub @value-change="onValueChange"',
        () => ({
          onValueChange,
        }),
      )
      const wheel = (deltaY: number, init: WheelEventInit = {}) =>
        inputEl().dispatchEvent(
          new WheelEvent('wheel', { deltaY, bubbles: true, cancelable: true, ...init }),
        )
      wheel(-100)
      await expect.element(input()).toHaveValue('5')
      await userEvent.click(input())
      wheel(-100)
      await expect.element(input()).toHaveValue('6')
      expect(onValueChange).toHaveBeenLastCalledWith(
        6,
        expect.objectContaining({ reason: 'wheel' }),
      )
      wheel(100, { shiftKey: true })
      await expect.element(input()).toHaveValue('-4')
    })

    it('ignores the wheel without allowWheelScrub', async () => {
      await renderField(':default-value="5"')
      await userEvent.click(input())
      inputEl().dispatchEvent(new WheelEvent('wheel', { deltaY: -100, cancelable: true }))
      await expect.element(input()).toHaveValue('5')
    })
  })

  describe('disabled & readOnly', () => {
    it('disables every part', async () => {
      await renderField(':default-value="1" disabled')
      await expect.element(input()).toBeDisabled()
      await expect.element(increment()).toBeDisabled()
      await expect.element(decrement()).toBeDisabled()
      for (const id of ['root', 'group']) {
        await expect.element(page.getByTestId(id)).toHaveAttribute('data-disabled', '')
      }
      await expect.element(input()).toHaveAttribute('data-disabled', '')
      await userEvent.click(increment(), { force: true })
      await expect.element(input()).toHaveValue('1')
    })

    it('is read-only', async () => {
      await renderField(':default-value="1" read-only allow-wheel-scrub')
      await expect.element(input()).toHaveAttribute('readonly')
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-readonly', '')
      await userEvent.click(input())
      await userEvent.keyboard('{ArrowUp}')
      await expect.element(input()).toHaveValue('1')
      await userEvent.click(increment(), { force: true })
      await expect.element(input()).toHaveValue('1')
    })

    it('sets data-required', async () => {
      await renderField('required')
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-required', '')
      await expect.element(input()).toBeRequired()
    })
  })

  describe('Field integration', () => {
    const fieldTemplate = (rootAttrs = '', numberAttrs = '') => `
      <Form @form-submit="onFormSubmit">
        <FieldRoot name="qty" data-testid="field" ${rootAttrs}>
          <FieldLabel>Quantity</FieldLabel>
          <NumberFieldRoot data-testid="root" ${numberAttrs}>
            <NumberFieldGroup>
              <NumberFieldDecrement>-</NumberFieldDecrement>
              <NumberFieldInput />
              <NumberFieldIncrement>+</NumberFieldIncrement>
            </NumberFieldGroup>
          </NumberFieldRoot>
          <FieldDescription>How many</FieldDescription>
          <FieldError data-testid="error" />
        </FieldRoot>
        <button type="submit">Submit</button>
      </Form>`

    it('labels, describes, validates and submits', async () => {
      const onFormSubmit = vi.fn()
      await render({
        components,
        setup: () => ({ onFormSubmit }),
        template: fieldTemplate('', 'required :min="2"'),
      })
      const control = page.getByLabelText('Quantity')
      await expect.element(control).toBeInTheDocument()
      expect(control.element()).toBe(inputEl())
      const describedBy = inputEl().getAttribute('aria-describedby') ?? ''
      expect(document.getElementById(describedBy)?.textContent).toBe('How many')

      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      await expect.element(page.getByTestId('error')).toBeInTheDocument()
      await expect.element(input()).toHaveFocus()
      await expect.element(input()).toHaveAttribute('aria-invalid', 'true')
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-invalid', '')
      expect(onFormSubmit).not.toHaveBeenCalled()

      await userEvent.click(increment())
      await expect.element(page.getByTestId('error')).not.toBeInTheDocument()
      await expect.element(input()).toHaveValue('2')
      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      expect(onFormSubmit).toHaveBeenCalledWith({ qty: 2 }, expect.anything())
    })

    it('reports range underflow of typed values', async () => {
      const onFormSubmit = vi.fn()
      await render({
        components,
        setup: () => ({ onFormSubmit }),
        template: fieldTemplate('validation-mode="onChange"', ':min="5" allow-out-of-range'),
      })
      await userEvent.type(input(), '3')
      await expect.element(page.getByTestId('error')).toBeInTheDocument()
      await userEvent.type(input(), '0')
      await expect.element(page.getByTestId('error')).not.toBeInTheDocument()
    })

    it('sets field state attributes on its parts', async () => {
      await render({
        components,
        setup: () => ({ onFormSubmit: () => {} }),
        template: fieldTemplate(),
      })
      const root = page.getByTestId('root')
      await expect.element(root).not.toHaveAttribute('data-filled')
      await userEvent.click(input())
      await expect.element(root).toHaveAttribute('data-focused', '')
      await expect.element(input()).toHaveAttribute('data-focused', '')
      await userEvent.keyboard('4')
      await expect.element(root).toHaveAttribute('data-filled', '')
      await expect.element(root).toHaveAttribute('data-dirty', '')
      await expect.element(increment()).toHaveAttribute('data-dirty', '')
      await userEvent.tab()
      await expect.element(root).toHaveAttribute('data-touched', '')
      await expect.element(root).not.toHaveAttribute('data-focused')
    })

    it('is disabled by Field.Root and Fieldset.Root', async () => {
      await render({
        components,
        setup: () => ({ onFormSubmit: () => {} }),
        template: `
          ${fieldTemplate('disabled')}
          <FieldsetRoot disabled>
            <FieldRoot>
              <FieldLabel>Other</FieldLabel>
              <NumberFieldRoot data-testid="other"><NumberFieldInput /></NumberFieldRoot>
            </FieldRoot>
          </FieldsetRoot>`,
      })
      await expect.element(page.getByLabelText('Quantity')).toBeDisabled()
      await expect.element(increment()).toBeDisabled()
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-disabled', '')
      await expect.element(page.getByLabelText('Other')).toBeDisabled()
      await expect.element(page.getByTestId('other')).toHaveAttribute('data-disabled', '')
    })

    it('submits the raw value through the hidden input', async () => {
      await render({
        components,
        template: `
          <form data-testid="form">
            <NumberFieldRoot name="price" :default-value="1234.5" :format="{ style: 'currency', currency: 'EUR' }">
              <NumberFieldInput aria-label="Price" />
            </NumberFieldRoot>
          </form>`,
      })
      const data = new FormData(page.getByTestId('form').element() as HTMLFormElement)
      expect(data.get('price')).toBe('1234.5')
    })
  })

  describe('Base UI parity', () => {
    it('exposes the hidden input through a template ref', async () => {
      const root = ref<{ input: HTMLInputElement | null } | null>(null)
      await render({
        components,
        setup: () => ({ root }),
        template: `<NumberFieldRoot ref="root" name="n" :default-value="2" read-only>${parts}</NumberFieldRoot>`,
      })
      await expect.poll(() => root.value?.input?.type).toBe('number')
      expect(root.value!.input!.name).toBe('n')
      expect(root.value!.input!.readOnly).toBe(true)
    })

    it('clamps browser autofill on the hidden input', async () => {
      await renderField('name="n" :max="50"')
      const hidden = document.querySelector('input[name="n"]') as HTMLInputElement
      hidden.value = '80'
      hidden.dispatchEvent(new Event('change', { bubbles: true }))
      await expect.element(input()).toHaveValue('50')
    })

    it('emits reason none for autofill', async () => {
      const onValueChange = vi.fn()
      await render({
        components,
        setup: () => ({ onValueChange }),
        template: `<NumberFieldRoot name="n" @value-change="onValueChange">${parts}</NumberFieldRoot>`,
      })
      const hidden = document.querySelector('input[name="n"]') as HTMLInputElement
      hidden.value = '7'
      hidden.dispatchEvent(new Event('change', { bubbles: true }))
      await expect.element(input()).toHaveValue('7')
      expect(onValueChange).toHaveBeenLastCalledWith(7, expect.objectContaining({ reason: 'none' }))
    })

    it('moves the caret to the end when focus is forwarded from the hidden input', async () => {
      await renderField('name="n" :default-value="1234"')
      const hidden = document.querySelector('input[name="n"]') as HTMLInputElement
      hidden.focus()
      await expect.poll(() => document.activeElement).toBe(inputEl())
      expect(inputEl().selectionStart).toBe(inputEl().value.length)
      expect(inputEl().selectionEnd).toBe(inputEl().value.length)
    })

    it('emits typed out-of-range values with allowOutOfRange', async () => {
      const onValueChange = vi.fn()
      await renderField(':max="10" allow-out-of-range @value-change="onValueChange"', () => ({
        onValueChange,
      }))
      await userEvent.type(input(), '50')
      expect(onValueChange).toHaveBeenLastCalledWith(
        50,
        expect.objectContaining({ reason: 'input-change' }),
      )
    })

    it('blocks the minus sign when negatives are impossible and duplicate separators', async () => {
      await renderField(':min="0"')
      await userEvent.type(input(), '-1.2.3')
      await expect.element(input()).toHaveValue('1.23')
    })

    it('accepts a minus sign with allowOutOfRange even when min is positive', async () => {
      await renderField(':min="0" allow-out-of-range')
      await userEvent.type(input(), '-4')
      await expect.element(input()).toHaveValue('-4')
    })

    it('ignores ctrl + wheel and horizontal wheel gestures, but uses shift + horizontal', async () => {
      const onValueCommitted = vi.fn()
      await renderField(
        ':default-value="5" :max="6" allow-wheel-scrub @value-committed="onValueCommitted"',
        () => ({ onValueCommitted }),
      )
      const wheel = (init: WheelEventInit) =>
        inputEl().dispatchEvent(
          new WheelEvent('wheel', { bubbles: true, cancelable: true, ...init }),
        )
      await userEvent.click(input())
      wheel({ deltaY: -100, ctrlKey: true })
      wheel({ deltaX: -100 })
      await expect.element(input()).toHaveValue('5')
      wheel({ deltaX: -100, shiftKey: true })
      await expect.element(input()).toHaveValue('6')
      expect(onValueCommitted).toHaveBeenCalledTimes(1)
      wheel({ deltaY: -100 })
      await expect.element(input()).toHaveValue('6')
      expect(onValueCommitted).toHaveBeenCalledTimes(1)
    })

    it('exposes read-only steppers as aria-disabled but keeps them enabled', async () => {
      await renderField(':default-value="1" read-only')
      for (const button of [increment(), decrement()]) {
        await expect.element(button).toHaveAttribute('aria-disabled', 'true')
        expect(button.element().hasAttribute('disabled')).toBe(false)
        expect(button.element().hasAttribute('aria-readonly')).toBe(false)
        expect(button.element().hasAttribute('data-disabled')).toBe(false)
        expect(button.element().hasAttribute('data-readonly')).toBe(true)
      }
    })

    it('commits on stepper release even when the value did not change', async () => {
      const onValueCommitted = vi.fn()
      await renderField(':default-value="5" :max="5" @value-committed="onValueCommitted"', () => ({
        onValueCommitted,
      }))
      pointer(decrement().element(), 'pointerdown')
      pointer(document, 'pointerup')
      expect(onValueCommitted).toHaveBeenLastCalledWith(
        4,
        expect.objectContaining({ reason: 'decrement-press' }),
      )
      pointer(decrement().element(), 'pointerdown')
      pointer(document, 'pointerup')
      expect(onValueCommitted).toHaveBeenCalledTimes(2)
    })

    it('clicks the pressed element when the scrub area is pressed without moving', async () => {
      vi.spyOn(HTMLElement.prototype, 'requestPointerLock').mockImplementation(() =>
        Promise.resolve(),
      )
      const onLabelClick = vi.fn()
      const onValueCommitted = vi.fn()
      await render({
        components,
        setup: () => ({ onLabelClick, onValueCommitted }),
        template: `
          <NumberFieldRoot :default-value="3" @value-committed="onValueCommitted">
            <NumberFieldScrubArea>
              <label data-testid="label" @click="onLabelClick">Amount</label>
            </NumberFieldScrubArea>
            <NumberFieldInput />
          </NumberFieldRoot>`,
      })
      const label = page.getByTestId('label').element()
      pointer(label, 'pointerdown', { clientX: 5, clientY: 5 })
      pointer(document, 'pointerup', { clientX: 5, clientY: 5 })
      await expect.poll(() => onLabelClick.mock.calls.length).toBe(1)
      expect(onValueCommitted).toHaveBeenCalledWith(3, expect.objectContaining({ reason: 'scrub' }))
    })

    it('keeps the numeric value on blur without a manual edit', async () => {
      const onValueChange = vi.fn()
      const onValueCommitted = vi.fn()
      const value = ref<number | null>(1234)
      await renderField(
        'v-model="value" locale="en-US" :format="{ notation: \'compact\' }" @value-change="onValueChange" @value-committed="onValueCommitted"',
        () => ({ value, onValueChange, onValueCommitted }),
      )
      await expect.element(input()).toHaveValue('1.2K')
      await userEvent.click(input())
      await userEvent.tab()
      await expect.element(input()).toHaveValue('1.2K')
      expect(value.value).toBe(1234)
      value.value = 1.234
      await renderField(
        'v-model="value" locale="en-US" :format="{ style: \'currency\', currency: \'USD\' }" @value-change="onValueChange"',
        () => ({ value, onValueChange }),
      )
      const currency = page.getByRole('textbox').nth(1)
      await expect.element(currency).toHaveValue('$1.23')
      await userEvent.click(currency)
      await userEvent.tab()
      expect(value.value).toBe(1.234)
      expect(onValueChange).not.toHaveBeenCalled()
      expect(onValueCommitted).not.toHaveBeenCalled()
    })

    it('applies explicit rounding options to the value on blur and while typing', async () => {
      const onValueChange = vi.fn()
      const value = ref<number | null>(1.5)
      await renderField(
        'v-model="value" :format="{ maximumFractionDigits: 0 }" @value-change="onValueChange"',
        () => ({ value, onValueChange }),
      )
      await userEvent.click(input())
      await userEvent.tab()
      expect(value.value).toBe(2)
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(
        2,
        expect.objectContaining({ reason: 'input-blur' }),
      )
      await userEvent.clear(input())
      await userEvent.type(input(), '3.6')
      expect(value.value).toBe(4)
      expect(onValueChange).toHaveBeenLastCalledWith(
        4,
        expect.objectContaining({ reason: 'input-change' }),
      )
    })

    it('notifies typed text that parses to the current value', async () => {
      const onValueChange = vi.fn()
      await renderField(':default-value="5" @value-change="onValueChange"', () => ({
        onValueChange,
      }))
      await userEvent.click(input())
      await userEvent.keyboard('.')
      await expect.element(input()).toHaveValue('5.')
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(
        5,
        expect.objectContaining({ reason: 'input-change' }),
      )
    })

    it('snaps small (Alt) steps to the nearest tick and other steps directionally', async () => {
      await renderField(':default-value="0.37" :small-step="0.1" snap-on-step')
      await userEvent.click(input())
      await userEvent.keyboard('{Alt>}{ArrowUp}{/Alt}')
      await expect.element(input()).toHaveValue('0.5')
      await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}')
      await expect.element(input()).toHaveValue('0.4')
      inputEl().blur()
      await renderField(':default-value="0.37" :small-step="0.1" snap-on-step')
      const second = page.getByRole('textbox').nth(1)
      await userEvent.click(second)
      await userEvent.keyboard('{ArrowUp}')
      await expect.element(second).toHaveValue('1')
      await userEvent.keyboard('{ArrowDown}{ArrowDown}')
      await expect.element(second).toHaveValue('-1')
    })

    it('steps decimals exactly', async () => {
      await renderField(':default-value="0.7" :step="0.1"')
      await userEvent.click(increment())
      await expect.element(input()).toHaveValue('0.8')
      await userEvent.click(increment())
      await expect.element(input()).toHaveValue('0.9')
    })

    it('seeds an empty field without a step direction', async () => {
      const onValueChange = vi.fn()
      await renderField('@value-change="onValueChange"', () => ({ onValueChange }))
      await userEvent.click(increment())
      await expect.element(input()).toHaveValue('0')
      expect(onValueChange.mock.calls[0][1].direction).toBeUndefined()
      await userEvent.click(increment())
      expect(onValueChange.mock.calls[1][1].direction).toBe(1)
    })

    it('rejects inserted text with invalid characters', async () => {
      const onValueChange = vi.fn()
      const onValueCommitted = vi.fn()
      await renderField(
        ':default-value="12" @value-change="onValueChange" @value-committed="onValueCommitted"',
        () => ({ onValueChange, onValueCommitted }),
      )
      await userEvent.click(input())
      document.execCommand('insertText', false, 'abc')
      await expect.element(input()).toHaveValue('12')
      expect(inputEl().selectionStart).toBe(2)
      document.execCommand('insertText', false, '3')
      await expect.element(input()).toHaveValue('123')
      await userEvent.tab()
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(
        123,
        expect.objectContaining({ reason: 'input-change' }),
      )
      expect(onValueCommitted).toHaveBeenCalledExactlyOnceWith(123, expect.anything())
    })

    it('pastes at the caret and blocks text that does not parse', async () => {
      const onValueChange = vi.fn()
      await renderField(':default-value="12" @value-change="onValueChange"', () => ({
        onValueChange,
      }))
      const paste = (text: string) => {
        const clipboardData = new DataTransfer()
        clipboardData.setData('text/plain', text)
        const event = new ClipboardEvent('paste', {
          clipboardData,
          bubbles: true,
          cancelable: true,
        })
        inputEl().dispatchEvent(event)
        return event.defaultPrevented
      }
      inputEl().focus()
      inputEl().setSelectionRange(1, 1)
      expect(paste('5')).toBe(true)
      await expect.element(input()).toHaveValue('152')
      expect(inputEl().selectionStart).toBe(2)
      expect(onValueChange).toHaveBeenLastCalledWith(
        152,
        expect.objectContaining({ reason: 'input-paste' }),
      )
      expect(paste('xyz')).toBe(true)
      await expect.element(input()).toHaveValue('152')
      expect(onValueChange).toHaveBeenCalledTimes(1)
    })

    it('stops the propagation of handled keys only', async () => {
      const parentKeys: string[] = []
      await render({
        components,
        setup: () => ({ onKeydown: (event: KeyboardEvent) => parentKeys.push(event.key) }),
        template: `<div @keydown="onKeydown"><NumberFieldRoot :default-value="5" :min="0" :max="9">${parts}</NumberFieldRoot></div>`,
      })
      await userEvent.click(input())
      await userEvent.keyboard('{ArrowUp}{ArrowDown}{Home}{End}x')
      await expect.element(input()).toHaveValue('9')
      expect(parentKeys).toEqual([])
      await userEvent.keyboard('{ArrowLeft}{Enter}1')
      expect(parentKeys).toEqual(['ArrowLeft', 'Enter', '1'])
    })

    it('exports data attribute names for every part', () => {
      expect(NumberField.NumberFieldRootDataAttributes.scrubbing).toBe('data-scrubbing')
      expect(NumberField.NumberFieldInputDataAttributes.readonly).toBe('data-readonly')
      expect(NumberField.NumberFieldScrubAreaCursorDataAttributes.focused).toBe('data-focused')
    })
  })

  it('exports a per-part state type for every part, each the shared Root state', () => {
    expectTypeOf<NumberFieldGroupState>().toEqualTypeOf<NumberFieldRootState>()
    expectTypeOf<NumberFieldIncrementState>().toEqualTypeOf<NumberFieldRootState>()
    expectTypeOf<NumberFieldDecrementState>().toEqualTypeOf<NumberFieldRootState>()
    expectTypeOf<NumberFieldInputState>().toEqualTypeOf<NumberFieldRootState>()
    expectTypeOf<NumberFieldScrubAreaState>().toEqualTypeOf<NumberFieldRootState>()
    expectTypeOf<NumberFieldScrubAreaCursorState>().toEqualTypeOf<NumberFieldRootState>()
  })

  it('exports the Base UI event reason and details type names', () => {
    expectTypeOf<NumberFieldRootChangeEventReason>().toEqualTypeOf<NumberFieldChangeReason>()
    expectTypeOf<NumberFieldRootChangeEventDetails>().toEqualTypeOf<NumberFieldChangeEventDetails>()
    expectTypeOf<NumberFieldRootCommitEventReason>().toEqualTypeOf<
      | 'input-blur'
      | 'input-clear'
      | 'keyboard'
      | 'increment-press'
      | 'decrement-press'
      | 'wheel'
      | 'scrub'
      | 'none'
    >()
    expectTypeOf<NumberFieldRootCommitEventDetails>().toEqualTypeOf<NumberFieldCommitEventDetails>()
  })

  it('formats with en-US while server rendering and hydrating, then with the runtime locale', async () => {
    const NumberFormat = Intl.NumberFormat
    const logs = [vi.spyOn(console, 'warn'), vi.spyOn(console, 'error')]
    Intl.NumberFormat = function (
      locale?: Intl.LocalesArgument,
      options?: Intl.NumberFormatOptions,
    ) {
      return new NumberFormat((locale ?? 'de-DE') as string, options)
    } as unknown as typeof Intl.NumberFormat
    const App = () => h(NumberField.Root, { defaultValue: 1234.5 }, () => h(NumberField.Input))
    const host = document.createElement('div')
    try {
      host.innerHTML = await renderToString(createSSRApp(App))
      document.body.appendChild(host)
      const input = host.querySelector('input')!
      expect(input.getAttribute('value')).toBe('1,234.5')
      const app = createSSRApp(App)
      app.mount(host)
      expect(host.querySelector('input')).toBe(input)
      const warnings = logs.flatMap((spy) => spy.mock.calls.flat()).map(String)
      expect(warnings.join(' ')).not.toMatch(/mismatch/i)
      await nextTick()
      expect(input.value).toBe('1.234,5')
      app.unmount()
    } finally {
      Intl.NumberFormat = NumberFormat
      logs.forEach((spy) => spy.mockRestore())
      host.remove()
    }
  })
})
