import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { nextTick, ref } from 'vue'
import * as Listbox from '.'
import * as Dialog from '../dialog'
import * as Field from '../field'
import { Form } from '../form'
import DirectionProvider from '../direction-provider/DirectionProvider.vue'
import { setPlatformOverride } from '../../internal/platform'
import { resolveListKeyCommand } from './keyCommand'

const components = {
  ListboxRoot: Listbox.Root,
  ListboxLabel: Listbox.Label,
  ListboxList: Listbox.List,
  ListboxItem: Listbox.Item,
  ListboxItemIndicator: Listbox.ItemIndicator,
  ListboxGroup: Listbox.Group,
  ListboxGroupLabel: Listbox.GroupLabel,
  DirectionProvider,
}

const fruits = ['Apple', 'Banana', 'Blueberry', 'Cherry', 'Date']

beforeAll(() => {
  const style = document.createElement('style')
  style.textContent = `
    [role="listbox"] { max-height: 120px; overflow: auto; }
    [role="option"] { padding: 4px; }`
  document.head.appendChild(style)
})

beforeEach(() => setPlatformOverride({ mac: false }))
afterEach(() => setPlatformOverride(null))

const listbox = () => page.getByRole('listbox')
const option = (name: string) => page.getByRole('option', { name, exact: true })
const selectedNames = () =>
  [...document.querySelectorAll('[role="option"][aria-selected="true"]')].map((el) =>
    el.textContent?.trim(),
  )

function items(extra: Record<string, string> = {}) {
  return fruits
    .map(
      (fruit) =>
        `<ListboxItem value="${fruit.toLowerCase()}" ${extra[fruit] ?? ''}>${fruit}</ListboxItem>`,
    )
    .join('')
}

function basic(root = '', list = '', itemAttrs: Record<string, string> = {}) {
  return `
    <button data-testid="before">before</button>
    <ListboxRoot ${root}>
      <ListboxLabel data-testid="label">Fruits</ListboxLabel>
      <ListboxList data-testid="list" ${list}>${items(itemAttrs)}</ListboxList>
    </ListboxRoot>
    <button data-testid="after">after</button>`
}

async function renderBasic(root = '', setup: Record<string, unknown> = {}, list = '') {
  return render({ components, setup: () => setup, template: basic(root, list) })
}

describe('Listbox', () => {
  describe('rendering and ARIA', () => {
    it('renders a labelled listbox of options', async () => {
      await renderBasic('default-value="banana"')
      const list = listbox().element()
      const label = page.getByTestId('label').element()
      await expect.element(listbox()).toHaveAccessibleName('Fruits')
      expect(list.tagName).toBe('DIV')
      expect(list.getAttribute('tabindex')).toBe('-1')
      expect(list.getAttribute('aria-orientation')).toBe('vertical')
      expect(list.getAttribute('data-orientation')).toBe('vertical')
      expect(list.hasAttribute('aria-multiselectable')).toBe(false)
      expect(list.id).toMatch(/-list$/)
      expect(label.tagName).toBe('DIV')
      expect(list.getAttribute('aria-labelledby')).toBe(label.id)
      expect(label.id).toBe(list.id.replace(/-list$/, '-label'))
      await expect.element(option('Banana')).toHaveAttribute('aria-selected', 'true')
      await expect.element(option('Banana')).toHaveAttribute('data-selected', '')
      await expect.element(option('Apple')).toHaveAttribute('aria-selected', 'false')
      expect(option('Apple').element().hasAttribute('data-selected')).toBe(false)
      expect(option('Banana').element().getAttribute('tabindex')).toBe('0')
      expect(option('Apple').element().getAttribute('tabindex')).toBe('-1')
    })

    it('can be named with aria-label on the list and renders custom elements', async () => {
      await render({
        components,
        template: `
          <ListboxRoot>
            <ListboxList aria-label="Colors" as="ul">
              <ListboxItem value="red" as="li">Red</ListboxItem>
              <ListboxItem value="blue" as-child><button type="button">Blue</button></ListboxItem>
            </ListboxList>
          </ListboxRoot>`,
      })
      await expect.element(listbox()).toHaveAccessibleName('Colors')
      expect(listbox().element().tagName).toBe('UL')
      expect(option('Red').element().tagName).toBe('LI')
      expect(option('Blue').element().tagName).toBe('BUTTON')
    })

    it('associates groups with their labels', async () => {
      await render({
        components,
        template: `
          <ListboxRoot>
            <ListboxList aria-label="People">
              <ListboxGroup data-testid="group">
                <ListboxGroupLabel data-testid="group-label">Engineering</ListboxGroupLabel>
                <ListboxItem value="a">Alex</ListboxItem>
              </ListboxGroup>
              <ListboxGroup>
                <ListboxGroupLabel id="custom">Design</ListboxGroupLabel>
                <ListboxItem value="r">Robin</ListboxItem>
              </ListboxGroup>
            </ListboxList>
          </ListboxRoot>`,
      })
      await expect.element(page.getByRole('group', { name: 'Engineering' })).toBeInTheDocument()
      await expect
        .element(page.getByRole('group', { name: 'Design' }))
        .toHaveAttribute('aria-labelledby', 'custom')
      expect(page.getByTestId('group-label').element().getAttribute('aria-hidden')).toBe('true')
    })

    it('throws a helpful error outside Listbox.Root', async () => {
      await expect(render(Listbox.List)).rejects.toThrow(
        '[base-vui] <Listbox.List> must be used within <Listbox.Root>.',
      )
      await expect(render(Listbox.GroupLabel)).rejects.toThrow(
        '[base-vui] <Listbox.GroupLabel> must be used within <Listbox.Group>.',
      )
    })

    it('exposes data attribute maps', () => {
      expect(Listbox.ListboxListDataAttributes).toEqual({
        disabled: 'data-disabled',
        orientation: 'data-orientation',
      })
      expect(Listbox.ListboxItemDataAttributes).toEqual({
        selected: 'data-selected',
        highlighted: 'data-highlighted',
        disabled: 'data-disabled',
      })
      expect(Listbox.ListboxItemIndicatorDataAttributes).toEqual({
        selected: 'data-selected',
        startingStyle: 'data-starting-style',
        endingStyle: 'data-ending-style',
      })
    })
  })

  describe('single selection', () => {
    it('selects on click (uncontrolled) and emits valueChange with details', async () => {
      const onValueChange = vi.fn()
      const onUpdate = vi.fn()
      await renderBasic('@value-change="onValueChange" @update:model-value="onUpdate"', {
        onValueChange,
        onUpdate,
      })
      await userEvent.click(option('Cherry'))
      await expect.element(option('Cherry')).toHaveAttribute('aria-selected', 'true')
      expect(onValueChange).toHaveBeenCalledWith(
        'cherry',
        expect.objectContaining({ reason: 'item-press', event: expect.any(MouseEvent) }),
      )
      expect(onUpdate).toHaveBeenCalledWith('cherry')
      await expect.element(option('Cherry')).toHaveFocus()
      await userEvent.click(option('Cherry'))
      expect(onValueChange).toHaveBeenCalledTimes(1)
      await userEvent.click(option('Apple'))
      expect(selectedNames()).toEqual(['Apple'])
    })

    it('supports v-model and a cancelable valueChange', async () => {
      const value = ref<string | null>('apple')
      const cancel = ref(false)
      const onValueChange = (_: unknown, details: { cancel: () => void }) => {
        if (cancel.value) details.cancel()
      }
      await renderBasic('v-model="value" @value-change="onValueChange"', { value, onValueChange })
      await userEvent.click(option('Date'))
      expect(value.value).toBe('date')
      value.value = 'banana'
      await expect.element(option('Banana')).toHaveAttribute('aria-selected', 'true')
      cancel.value = true
      await userEvent.click(option('Apple'))
      expect(value.value).toBe('banana')
      expect(selectedNames()).toEqual(['Banana'])
      value.value = null
      await expect.poll(selectedNames).toEqual([])
    })

    it('selects with Enter and Space', async () => {
      const value = ref<string | null>(null)
      await renderBasic('v-model="value"', { value })
      await userEvent.click(page.getByTestId('before'))
      await userEvent.keyboard('{Tab}')
      await expect.element(option('Apple')).toHaveFocus()
      await userEvent.keyboard('{ArrowDown}')
      expect(value.value).toBe(null)
      await userEvent.keyboard('{Enter}')
      expect(value.value).toBe('banana')
      await userEvent.keyboard('{ArrowDown}{ }')
      expect(value.value).toBe('blueberry')
    })
  })

  describe('keyboard navigation', () => {
    it('moves focus with arrows, Home and End without wrapping; Tab enters on the selected item', async () => {
      await renderBasic('default-value="blueberry"')
      await userEvent.click(page.getByTestId('before'))
      await userEvent.keyboard('{Tab}')
      await expect.element(option('Blueberry')).toHaveFocus()
      await expect.element(option('Blueberry')).toHaveAttribute('data-highlighted', '')
      await userEvent.keyboard('{ArrowUp}')
      await expect.element(option('Banana')).toHaveFocus()
      expect(option('Blueberry').element().hasAttribute('data-highlighted')).toBe(false)
      await userEvent.keyboard('{Home}')
      await expect.element(option('Apple')).toHaveFocus()
      await userEvent.keyboard('{ArrowUp}')
      await expect.element(option('Apple')).toHaveFocus()
      await userEvent.keyboard('{End}')
      await expect.element(option('Date')).toHaveFocus()
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(option('Date')).toHaveFocus()
      expect(option('Date').element().getAttribute('tabindex')).toBe('0')
      expect(selectedNames()).toEqual(['Blueberry'])
      await userEvent.keyboard('{Tab}')
      await expect.element(page.getByTestId('after')).toHaveFocus()
      expect(option('Date').element().hasAttribute('data-highlighted')).toBe(false)
      await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
      await expect.element(option('Blueberry')).toHaveFocus()
    })

    it('uses left and right arrows when horizontal, mirrored in RTL', async () => {
      await render({
        components,
        template: `
          <DirectionProvider direction="rtl">
            <ListboxRoot orientation="horizontal" default-value="banana">
              <ListboxList aria-label="Fruits">${items()}</ListboxList>
            </ListboxRoot>
          </DirectionProvider>`,
      })
      expect(listbox().element().getAttribute('aria-orientation')).toBe('horizontal')
      await userEvent.click(option('Banana'))
      await userEvent.keyboard('{ArrowLeft}')
      await expect.element(option('Blueberry')).toHaveFocus()
      await userEvent.keyboard('{ArrowRight}{ArrowRight}')
      await expect.element(option('Apple')).toHaveFocus()
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(option('Apple')).toHaveFocus()
    })

    it('typeahead focuses matching items, cycles on repeated letters and Space continues a search', async () => {
      await render({
        components,
        template: `
          <ListboxRoot>
            <ListboxList aria-label="Places">
              <ListboxItem value="1">New Delhi</ListboxItem>
              <ListboxItem value="2">New York</ListboxItem>
              <ListboxItem value="3">Boston</ListboxItem>
              <ListboxItem value="4">Berlin</ListboxItem>
              <ListboxItem value="5" label="Zurich">Zürich</ListboxItem>
            </ListboxList>
          </ListboxRoot>`,
      })
      await userEvent.click(option('New Delhi'))
      await userEvent.keyboard('b')
      await expect.element(option('Boston')).toHaveFocus()
      await userEvent.keyboard('b')
      await expect.element(option('Berlin')).toHaveFocus()
      await userEvent.keyboard('{Home}')
      await userEvent.keyboard('new y')
      await expect.element(option('New York')).toHaveFocus()
      expect(option('New York').element().getAttribute('aria-selected')).toBe('false')
      await userEvent.keyboard('{Home}z')
      await expect.element(option('Zürich')).toHaveFocus()
    })

    it('activateOnFocus selects the focused item, and a disabled item clears the selection', async () => {
      const value = ref<string | null>('apple')
      const onValueChange = vi.fn()
      await render({
        components,
        setup: () => ({ value, onValueChange }),
        template: `
          <ListboxRoot v-model="value" activate-on-focus @value-change="onValueChange">
            <ListboxList aria-label="Fruits">${items({ Banana: 'disabled' })}</ListboxList>
          </ListboxRoot>`,
      })
      await userEvent.click(option('Apple'))
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(option('Banana')).toHaveFocus()
      expect(value.value).toBe(null)
      expect(onValueChange).toHaveBeenLastCalledWith(
        null,
        expect.objectContaining({ reason: 'list-navigation', event: expect.any(KeyboardEvent) }),
      )
      await userEvent.keyboard('{ArrowDown}')
      expect(value.value).toBe('blueberry')
      await userEvent.keyboard('c')
      expect(value.value).toBe('cherry')
    })
  })

  describe('multiple selection', () => {
    it('toggles items independently on click and Space', async () => {
      const value = ref<string[]>(['banana'])
      await renderBasic('multiple v-model="value"', { value })
      expect(listbox().element().getAttribute('aria-multiselectable')).toBe('true')
      await userEvent.click(option('Apple'))
      expect(value.value).toEqual(['banana', 'apple'])
      await userEvent.click(option('Banana'))
      expect(value.value).toEqual(['apple'])
      await userEvent.keyboard('{ArrowDown}{ }')
      expect(value.value).toEqual(['apple', 'blueberry'])
      setPlatformOverride({ mac: true })
      await userEvent.keyboard('{ArrowDown}{Alt>}{ }{/Alt}')
      expect(value.value).toEqual(['apple', 'blueberry', 'cherry'])
    })

    it('Shift+click selects and resizes a range from the anchor', async () => {
      const value = ref<string[]>(['date'])
      await renderBasic('multiple v-model="value"', { value })
      await userEvent.click(option('Apple'))
      await userEvent.click(option('Blueberry'), { modifiers: ['Shift'] })
      expect([...value.value].sort()).toEqual(['apple', 'banana', 'blueberry', 'date'])
      await userEvent.click(option('Banana'), { modifiers: ['Shift'] })
      expect([...value.value].sort()).toEqual(['apple', 'banana', 'date'])
      await expect.element(option('Banana')).toHaveFocus()
    })

    it('Shift+Arrow extends, Ctrl+Shift+End selects to the end and Ctrl+A selects all enabled items', async () => {
      const value = ref<string[]>([])
      await render({
        components,
        setup: () => ({ value }),
        template: `
          <ListboxRoot multiple v-model="value">
            <ListboxList aria-label="Fruits">${items({ Date: 'disabled' })}</ListboxList>
          </ListboxRoot>`,
      })
      await userEvent.click(option('Banana'))
      await userEvent.keyboard('{Shift>}{ArrowDown}{ArrowDown}{/Shift}')
      expect(value.value).toEqual(['banana', 'blueberry', 'cherry'])
      await expect.element(option('Cherry')).toHaveFocus()
      await userEvent.keyboard('{Shift>}{ArrowUp}{/Shift}')
      expect(value.value).toEqual(['banana', 'blueberry'])
      await userEvent.click(option('Banana'))
      await userEvent.click(option('Blueberry'))
      expect(value.value).toEqual([])
      await userEvent.keyboard('{Control>}{Shift>}{End}{/Shift}{/Control}')
      expect(value.value).toEqual(['blueberry', 'cherry'])
      await expect.element(option('Date')).toHaveFocus()
      await userEvent.keyboard('{Control>}a{/Control}')
      expect([...value.value].sort()).toEqual(['apple', 'banana', 'blueberry', 'cherry'])
    })

    it("'opt-in' replaces the selection on click and toggles with Ctrl+click; Ctrl+Arrow moves without selecting", async () => {
      const value = ref<string[]>(['apple'])
      await renderBasic('multiple="opt-in" activate-on-focus v-model="value"', { value })
      await userEvent.click(option('Banana'))
      expect(value.value).toEqual(['banana'])
      await userEvent.click(option('Cherry'), { modifiers: ['ControlOrMeta'] })
      expect(value.value).toEqual(['banana', 'cherry'])
      await userEvent.keyboard('{Control>}{ArrowDown}{/Control}')
      await expect.element(option('Date')).toHaveFocus()
      expect(value.value).toEqual(['banana', 'cherry'])
      await userEvent.keyboard('{ArrowUp}')
      expect(value.value).toEqual(['cherry'])
    })

    it('converts the uncontrolled value when multiple changes', async () => {
      const multiple = ref(false)
      await renderBasic(':multiple="multiple" default-value="banana"', { multiple })
      multiple.value = true
      await nextTick()
      await userEvent.click(option('Apple'))
      expect(selectedNames()).toEqual(['Apple', 'Banana'])
      multiple.value = false
      await expect.poll(selectedNames).toEqual(['Banana'])
    })
  })

  describe('disabled', () => {
    it('a disabled root ignores interaction and has no tab stop', async () => {
      const onValueChange = vi.fn()
      await renderBasic('disabled default-value="apple" @value-change="onValueChange"', {
        onValueChange,
      })
      const list = listbox().element()
      expect(list.getAttribute('aria-disabled')).toBe('true')
      expect(list.hasAttribute('data-disabled')).toBe(true)
      expect(document.querySelectorAll('[role="option"][tabindex="0"]')).toHaveLength(0)
      await expect.element(option('Banana')).toHaveAttribute('data-disabled', '')
      await expect.element(option('Banana')).toHaveAttribute('aria-disabled', 'true')
      await userEvent.click(option('Banana'), { force: true })
      await userEvent.keyboard('{ArrowDown}{Enter}')
      expect(onValueChange).not.toHaveBeenCalled()
      await userEvent.click(page.getByTestId('label'))
      expect(document.activeElement).not.toBe(option('Apple').element())
    })

    it('a disabled item stays focusable but cannot be selected', async () => {
      const value = ref<string | null>(null)
      await render({
        components,
        setup: () => ({ value }),
        template: `
          <ListboxRoot v-model="value">
            <ListboxList aria-label="Fruits">${items({ Apple: 'disabled' })}</ListboxList>
          </ListboxRoot>`,
      })
      expect(option('Banana').element().getAttribute('tabindex')).toBe('0')
      await userEvent.click(option('Apple'), { force: true })
      expect(value.value).toBe(null)
      await userEvent.click(option('Banana'))
      await userEvent.keyboard('{ArrowUp}')
      await expect.element(option('Apple')).toHaveFocus()
      await expect.element(option('Apple')).toHaveAttribute('data-highlighted', '')
      await userEvent.keyboard('{Enter}')
      expect(value.value).toBe('banana')
    })
  })

  describe('highlight, label and focus', () => {
    it('emits itemHighlighted with the reason and -1 when focus leaves', async () => {
      const onItemHighlighted = vi.fn()
      await renderBasic('@item-highlighted="onItemHighlighted"', { onItemHighlighted })
      await userEvent.click(option('Banana'))
      await expect
        .poll(() => onItemHighlighted.mock.lastCall)
        .toEqual(['banana', expect.objectContaining({ reason: 'none', index: 1 })])
      await userEvent.keyboard('{ArrowDown}')
      await expect
        .poll(() => onItemHighlighted.mock.lastCall)
        .toEqual(['blueberry', expect.objectContaining({ reason: 'keyboard', index: 2 })])
      await userEvent.click(page.getByTestId('after'))
      await expect
        .poll(() => onItemHighlighted.mock.lastCall)
        .toEqual([undefined, expect.objectContaining({ reason: 'none', index: -1 })])
    })

    it('clicking the label focuses the tab stop item', async () => {
      await renderBasic('default-value="cherry"')
      await userEvent.click(page.getByTestId('label'))
      await expect.element(option('Cherry')).toHaveFocus()
      await expect.element(option('Cherry')).toHaveAttribute('data-highlighted', '')
    })

    it('moves focus to a neighbour when the focused item is removed', async () => {
      const list = ref(['a', 'b', 'c'])
      await render({
        components,
        setup: () => ({ list }),
        template: `
          <ListboxRoot>
            <ListboxList aria-label="Letters">
              <ListboxItem v-for="v in list" :key="v" :value="v">{{ v.toUpperCase() }}</ListboxItem>
            </ListboxList>
          </ListboxRoot>`,
      })
      await userEvent.click(option('B'))
      list.value = ['a', 'c']
      await expect.element(option('C')).toHaveFocus()
      list.value = ['a']
      await expect.element(option('A')).toHaveFocus()
      await expect.element(option('A')).toHaveAttribute('data-highlighted', '')
    })
  })

  describe('ItemIndicator', () => {
    it('renders only for the selected item unless keepMounted', async () => {
      await render({
        components,
        template: `
          <ListboxRoot default-value="a">
            <ListboxList aria-label="Letters">
              <ListboxItem value="a">A<ListboxItemIndicator data-testid="ia">✓</ListboxItemIndicator></ListboxItem>
              <ListboxItem value="b">B<ListboxItemIndicator data-testid="ib">✓</ListboxItemIndicator></ListboxItem>
              <ListboxItem value="c">C<ListboxItemIndicator keep-mounted data-testid="ic">✓</ListboxItemIndicator></ListboxItem>
            </ListboxList>
          </ListboxRoot>`,
      })
      await expect.element(page.getByTestId('ia')).toHaveAttribute('data-selected', '')
      expect(page.getByTestId('ia').element().getAttribute('aria-hidden')).toBe('true')
      expect(page.getByTestId('ia').element().tagName).toBe('SPAN')
      expect(document.querySelector('[data-testid="ib"]')).toBeNull()
      expect(page.getByTestId('ic').element().hasAttribute('hidden')).toBe(true)
      await expect.element(option('A')).toBeInTheDocument()
      await userEvent.click(option('C'))
      await expect.element(page.getByTestId('ic')).toHaveAttribute('data-selected', '')
      expect(page.getByTestId('ic').element().hasAttribute('hidden')).toBe(false)
      await expect.poll(() => document.querySelector('[data-testid="ia"]')).toBeNull()
    })

    it('typeahead ignores the indicator text', async () => {
      await render({
        components,
        template: `
          <ListboxRoot default-value="b">
            <ListboxList aria-label="Letters">
              <ListboxItem value="a">Alpha</ListboxItem>
              <ListboxItem value="b"><ListboxItemIndicator>x</ListboxItemIndicator>Beta</ListboxItem>
              <ListboxItem value="x">Xi</ListboxItem>
            </ListboxList>
          </ListboxRoot>`,
      })
      await userEvent.click(option('Alpha'))
      await userEvent.keyboard('x')
      await expect.element(option('Xi')).toHaveFocus()
    })
  })

  describe('forms', () => {
    it('does not submit a value or register with Field, like Base UI', async () => {
      const onSubmit = vi.fn()
      await render({
        components: { ...components, Form, FieldRoot: Field.Root, FieldLabel: Field.Label },
        setup: () => ({ onSubmit }),
        template: `
          <Form @form-submit="onSubmit">
            <FieldRoot name="fruit">
              <ListboxRoot default-value="apple">
                <ListboxLabel>Fruit</ListboxLabel>
                <ListboxList>${items()}</ListboxList>
              </ListboxRoot>
            </FieldRoot>
            <button type="submit">Submit</button>
          </Form>`,
      })
      expect(document.querySelectorAll('input')).toHaveLength(0)
      await expect.element(listbox()).toHaveAccessibleName('Fruit')
      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      await expect.poll(() => onSubmit.mock.calls.length).toBe(1)
      expect(onSubmit.mock.calls[0][0].fruit).toBeUndefined()
    })
  })

  describe('inside a Dialog', () => {
    it('navigates and selects without closing the dialog; Escape closes it', async () => {
      const open = ref(true)
      const value = ref<string | null>(null)
      await render({
        components: {
          ...components,
          DialogRoot: Dialog.Root,
          DialogPortal: Dialog.Portal,
          DialogPopup: Dialog.Popup,
          DialogTitle: Dialog.Title,
        },
        setup: () => ({ open, value }),
        template: `
          <DialogRoot v-model:open="open">
            <DialogPortal>
              <DialogPopup data-testid="dialog">
                <DialogTitle>Pick</DialogTitle>
                <ListboxRoot v-model="value">
                  <ListboxLabel>Fruits</ListboxLabel>
                  <ListboxList>${items()}</ListboxList>
                </ListboxRoot>
              </DialogPopup>
            </DialogPortal>
          </DialogRoot>`,
      })
      await expect.element(page.getByTestId('dialog')).toBeVisible()
      await userEvent.click(option('Banana'))
      expect(value.value).toBe('banana')
      expect(open.value).toBe(true)
      await userEvent.keyboard('{ArrowDown}{Enter}')
      expect(value.value).toBe('blueberry')
      await userEvent.keyboard('c')
      await expect.element(option('Cherry')).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('dialog')).not.toBeInTheDocument()
      expect(open.value).toBe(false)
    })
  })

  describe('resolveListKeyCommand', () => {
    const base = {
      orientation: 'vertical' as const,
      rtl: false,
      currentIndex: 1,
      count: 4,
      multiple: true as const,
      activateOnFocus: false,
      mac: true,
    }
    const key = (
      k: string,
      mods: Partial<Record<'shiftKey' | 'ctrlKey' | 'metaKey' | 'altKey', boolean>> = {},
    ) => ({
      key: k,
      shiftKey: false,
      ctrlKey: false,
      metaKey: false,
      altKey: false,
      ...mods,
    })

    it('uses Option+Arrow on macOS to move without selecting', () => {
      expect(
        resolveListKeyCommand(key('ArrowDown', { altKey: true }), { ...base, multiple: 'opt-in' }),
      ).toEqual({ type: 'move', index: 2, focusOnly: true })
      expect(
        resolveListKeyCommand(key('ArrowDown', { ctrlKey: true }), { ...base, multiple: 'opt-in' }),
      ).toBe(null)
    })

    it('owns Shift+Arrow in single selection and selects all with the A key position', () => {
      expect(
        resolveListKeyCommand(key('ArrowDown', { shiftKey: true }), { ...base, multiple: false }),
      ).toEqual({ type: 'none' })
      expect(resolveListKeyCommand({ ...key('ф', { metaKey: true }), code: 'KeyA' }, base)).toEqual(
        { type: 'selectAll' },
      )
    })
  })
})
