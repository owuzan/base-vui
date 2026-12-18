import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { defineComponent, ref } from 'vue'
import * as Autocomplete from '.'
import * as Dialog from '../dialog'
import * as Field from '../field'
import { Form } from '../form'

const components = {
  AutocompleteRoot: Autocomplete.Root,
  AutocompleteInput: Autocomplete.Input,
  AutocompleteTrigger: Autocomplete.Trigger,
  AutocompleteClear: Autocomplete.Clear,
  AutocompleteValue: Autocomplete.Value,
  AutocompletePortal: Autocomplete.Portal,
  AutocompletePositioner: Autocomplete.Positioner,
  AutocompletePopup: Autocomplete.Popup,
  AutocompleteList: Autocomplete.List,
  AutocompleteItem: Autocomplete.Item,
  AutocompleteEmpty: Autocomplete.Empty,
  AutocompleteStatus: Autocomplete.Status,
}

const tags = [
  { id: 't1', value: 'feature' },
  { id: 't2', value: 'fix' },
  { id: 't3', value: 'bug' },
  { id: 't4', value: 'docs' },
]

const popup = `
  <AutocompletePortal>
    <AutocompletePositioner>
      <AutocompletePopup data-testid="popup">
        <AutocompleteStatus data-testid="status">{{ status }}</AutocompleteStatus>
        <AutocompleteEmpty data-testid="empty">No tags</AutocompleteEmpty>
        <AutocompleteList v-slot="{ item }">
          <AutocompleteItem :value="item" :disabled="item.value === disabledTag">{{ item.value }}</AutocompleteItem>
        </AutocompleteList>
      </AutocompletePopup>
    </AutocompletePositioner>
  </AutocompletePortal>`

function renderAutocomplete(rootAttrs = '', setup: Record<string, unknown> = {}, extra = '') {
  return render({
    components: { ...components, Form },
    setup: () => ({ tags, status: '', disabledTag: null, ...setup }),
    template: `
      <AutocompleteRoot :items="tags" ${rootAttrs}>
        <AutocompleteInput aria-label="Tag" />
        <AutocompleteClear data-testid="clear" aria-label="Clear">x</AutocompleteClear>
        ${popup}
      </AutocompleteRoot>${extra}`,
  })
}

const input = () => page.getByRole('combobox', { name: 'Tag' })
const inputEl = () => input().element() as HTMLInputElement
const option = (name: string) => page.getByRole('option', { name, exact: true })
const optionCount = () => document.querySelectorAll('[role="option"]').length
const highlightedText = () =>
  document.querySelector('[role="option"][data-highlighted]')?.textContent?.trim()

describe('Autocomplete', () => {
  describe('rendering and ARIA', () => {
    it('renders a combobox input whose aria-autocomplete reflects the mode', async () => {
      const mode = ref('list')
      await renderAutocomplete(':mode="mode"', { mode })
      await expect.element(input()).toHaveAttribute('aria-autocomplete', 'list')
      await expect.element(input()).toHaveAttribute('aria-expanded', 'false')
      mode.value = 'both'
      await expect.element(input()).toHaveAttribute('aria-autocomplete', 'both')
      mode.value = 'inline'
      await expect.element(input()).toHaveAttribute('aria-autocomplete', 'inline')
    })

    it('does not open on input click by default but opens on typing', async () => {
      await renderAutocomplete()
      await userEvent.click(input())
      expect(document.querySelector('[role="listbox"]')).toBeNull()
      await userEvent.keyboard('f')
      await expect.element(page.getByRole('listbox')).toBeVisible()
      expect(optionCount()).toBe(2)
      await expect.element(option('bug')).not.toBeInTheDocument()
    })

    it('options are aria-selected when highlighted and referenced by aria-activedescendant', async () => {
      await renderAutocomplete()
      await userEvent.type(input(), 'f')
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(option('feature')).toHaveAttribute('aria-selected', 'true')
      expect(inputEl().getAttribute('aria-activedescendant')).toBe(option('feature').element().id)
      expect(document.activeElement).toBe(inputEl())
    })
  })

  it('names Autocomplete in errors for parts used outside the Root', async () => {
    await expect(render(Autocomplete.Input)).rejects.toThrow(
      '<Autocomplete.Input> must be used within <Autocomplete.Root>',
    )
  })

  describe('value', () => {
    it('is uncontrolled with defaultValue and emits valueChange with reasons', async () => {
      const onValueChange = vi.fn()
      await renderAutocomplete('default-value="do" @value-change="onValueChange"', {
        onValueChange,
      })
      await expect.element(input()).toHaveValue('do')
      await userEvent.type(input(), 'c')
      expect(onValueChange).toHaveBeenLastCalledWith(
        'doc',
        expect.objectContaining({ reason: 'input-change' }),
      )
      await userEvent.click(option('docs'))
      await expect.element(input()).toHaveValue('docs')
      expect(onValueChange).toHaveBeenLastCalledWith(
        'docs',
        expect.objectContaining({ reason: 'item-press' }),
      )
      await expect.element(page.getByRole('listbox')).not.toBeInTheDocument()
    })

    it('is controlled with v-model and v-model:open', async () => {
      const value = ref('')
      const open = ref(false)
      await renderAutocomplete('v-model="value" v-model:open="open"', { value, open })
      await userEvent.type(input(), 'bu')
      expect(value.value).toBe('bu')
      expect(open.value).toBe(true)
      await userEvent.keyboard('{ArrowDown}{Enter}')
      expect(value.value).toBe('bug')
      expect(open.value).toBe(false)
      value.value = 'external'
      await expect.element(input()).toHaveValue('external')
    })

    it('keeps free-form text on blur', async () => {
      await renderAutocomplete('', {}, '<button>after</button>')
      await userEvent.type(input(), 'custom')
      await userEvent.tab()
      await expect.element(input()).toHaveValue('custom')
      expect(document.querySelector('[role="listbox"]')).toBeNull()
    })

    it('renders the value with Autocomplete.Value', async () => {
      await render({
        components,
        template: `
          <AutocompleteRoot default-value="hello">
            <AutocompleteInput aria-label="Tag" />
            <span data-testid="value"><AutocompleteValue /></span>
          </AutocompleteRoot>`,
      })
      await expect.element(page.getByTestId('value')).toHaveTextContent('hello')
      await userEvent.type(input(), '!')
      await expect.element(page.getByTestId('value')).toHaveTextContent('hello!')
    })

    it('Clear empties the input', async () => {
      await renderAutocomplete('default-value="fix"')
      await userEvent.click(page.getByTestId('clear'))
      await expect.element(input()).toHaveValue('')
      await expect.element(page.getByTestId('clear')).not.toBeInTheDocument()
    })
  })

  describe('modes', () => {
    it('list: navigation does not change the input text', async () => {
      await renderAutocomplete()
      await userEvent.type(input(), 'f')
      await userEvent.keyboard('{ArrowDown}{ArrowDown}')
      await expect.poll(highlightedText).toBe('fix')
      await expect.element(input()).toHaveValue('f')
    })

    it('both: filters and fills the input with the highlighted item, Escape restores', async () => {
      await renderAutocomplete('mode="both"')
      await userEvent.type(input(), 'f')
      expect(optionCount()).toBe(2)
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(input()).toHaveValue('feature')
      expect(optionCount()).toBe(2)
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(input()).toHaveValue('fix')
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(input()).toHaveValue('f')
      await userEvent.keyboard('{ArrowDown}{Escape}')
      await expect.element(input()).toHaveValue('f')
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
    })

    it('inline: items are not filtered but the input is completed', async () => {
      await renderAutocomplete('mode="inline"')
      await userEvent.type(input(), 'f')
      expect(optionCount()).toBe(4)
      await userEvent.keyboard('{ArrowUp}')
      await expect.element(input()).toHaveValue('docs')
      await userEvent.keyboard('{Enter}')
      await expect.element(input()).toHaveValue('docs')
    })

    it('none: items are static and the input is unchanged', async () => {
      await renderAutocomplete('mode="none"')
      await userEvent.type(input(), 'zzz')
      expect(optionCount()).toBe(4)
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(input()).toHaveValue('zzz')
    })
  })

  describe('keyboard and pointer', () => {
    it("autoHighlight='always' highlights the first item when opening", async () => {
      await renderAutocomplete('auto-highlight="always" open-on-input-click')
      await userEvent.click(input())
      await expect.poll(highlightedText).toBe('feature')
    })

    it('autoHighlight highlights the first match after typing', async () => {
      await renderAutocomplete('auto-highlight')
      await userEvent.type(input(), 'd')
      await expect.poll(highlightedText).toBe('docs')
      await userEvent.keyboard('{Enter}')
      await expect.element(input()).toHaveValue('docs')
    })

    it('clears the hover highlight on pointer leave unless keepHighlight', async () => {
      const keep = ref(false)
      await renderAutocomplete(
        ':keep-highlight="keep"',
        { keep },
        '<div data-testid="away">away</div>',
      )
      await userEvent.type(input(), 'f')
      await userEvent.hover(option('fix'))
      await expect.poll(highlightedText).toBe('fix')
      await userEvent.hover(page.getByTestId('away'))
      await expect.poll(highlightedText).toBe(undefined)
      keep.value = true
      await userEvent.hover(option('feature'))
      await userEvent.hover(page.getByTestId('away'))
      await expect.poll(highlightedText).toBe('feature')
    })

    it('skips disabled items', async () => {
      await renderAutocomplete('', { disabledTag: 'fix' })
      await userEvent.type(input(), 'f')
      await userEvent.keyboard('{ArrowDown}{ArrowDown}')
      await expect.poll(highlightedText).toBe(undefined)
      await expect.element(option('fix')).toHaveAttribute('data-disabled', '')
    })

    it('shows Empty and keeps Status mounted', async () => {
      const status = ref('Loading')
      await renderAutocomplete('', { status })
      await userEvent.type(input(), 'qq')
      await expect.element(page.getByTestId('empty')).toHaveTextContent('No tags')
      await expect.element(page.getByTestId('status')).toHaveAttribute('role', 'status')
      await expect.element(page.getByTestId('status')).toHaveTextContent('Loading')
      await expect.element(input()).toHaveAttribute('data-list-empty', '')
    })

    it('submitOnItemClick submits the owning form', async () => {
      const onSubmit = vi.fn((event: Event) => event.preventDefault())
      await render({
        components,
        setup: () => ({ tags, onSubmit, status: '', disabledTag: null }),
        template: `
          <form @submit="onSubmit">
            <AutocompleteRoot :items="tags" submit-on-item-click name="q">
              <AutocompleteInput aria-label="Tag" />
              ${popup}
            </AutocompleteRoot>
          </form>`,
      })
      await userEvent.type(input(), 'bu')
      await userEvent.click(option('bug'))
      await expect.poll(() => onSubmit.mock.calls.length).toBe(1)
      expect(inputEl().name).toBe('q')
    })
  })

  describe('disabled and readOnly', () => {
    it('disabled prevents typing and opening', async () => {
      await renderAutocomplete('disabled')
      await expect.element(input()).toBeDisabled()
      await expect.element(input()).toHaveAttribute('data-disabled', '')
    })

    it('readOnly opens and browses the popup without changing the value', async () => {
      await renderAutocomplete('read-only mode="both" default-value=""')
      await expect.element(input()).toHaveAttribute('aria-autocomplete', 'none')
      await userEvent.click(input())
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(page.getByRole('listbox')).toBeVisible()
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(highlightedText).toBeTruthy()
      await expect.element(input()).toHaveValue('')
      await userEvent.keyboard('{Enter}')
      await expect.element(input()).toHaveValue('')
      await expect.element(page.getByRole('listbox')).toBeVisible()
    })
  })

  describe('Field and layers', () => {
    it('integrates with Field and Form', async () => {
      const onFormSubmit = vi.fn()
      await render({
        components: {
          ...components,
          Form,
          FieldRoot: Field.Root,
          FieldLabel: Field.Label,
          FieldError: Field.Error,
        },
        setup: () => ({ tags, onFormSubmit, status: '', disabledTag: null }),
        template: `
          <Form @form-submit="onFormSubmit">
            <FieldRoot name="tag">
              <FieldLabel>Search</FieldLabel>
              <AutocompleteRoot :items="tags" required>
                <AutocompleteInput />
                ${popup}
              </AutocompleteRoot>
              <FieldError data-testid="error" match="valueMissing">Required</FieldError>
            </FieldRoot>
            <button type="submit">Submit</button>
          </Form>`,
      })
      const field = page.getByRole('combobox', { name: 'Search' })
      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      await expect.element(page.getByTestId('error')).toBeVisible()
      await expect.poll(() => document.activeElement).toBe(field.element())
      await userEvent.keyboard('free text')
      await expect.element(page.getByTestId('error')).not.toBeInTheDocument()
      await expect.element(field).toHaveAttribute('data-filled', '')
      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      expect(onFormSubmit).toHaveBeenCalledWith({ tag: 'free text' }, expect.anything())
    })

    it('works inside a Dialog', async () => {
      await render({
        components: {
          ...components,
          DialogRoot: Dialog.Root,
          DialogPortal: Dialog.Portal,
          DialogPopup: Dialog.Popup,
        },
        setup: () => ({ tags, status: '', disabledTag: null }),
        template: `
          <DialogRoot default-open>
            <DialogPortal>
              <DialogPopup data-testid="dialog">
                <AutocompleteRoot :items="tags">
                  <AutocompleteInput data-testid="input" />
                  ${popup}
                </AutocompleteRoot>
              </DialogPopup>
            </DialogPortal>
          </DialogRoot>`,
      })
      const dialogInput = page.getByTestId('input')
      await userEvent.type(dialogInput, 'd')
      await expect.element(page.getByTestId('popup')).toBeVisible()
      await userEvent.click(page.getByText('docs'))
      await expect.element(dialogInput).toHaveValue('docs')
      await expect.element(page.getByTestId('dialog')).toBeVisible()
      await userEvent.type(dialogInput, 'x')
      await userEvent.clear(dialogInput)
      await userEvent.type(dialogInput, 'f')
      await expect.element(page.getByTestId('popup')).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      await expect.element(page.getByTestId('dialog')).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('dialog')).not.toBeInTheDocument()
    })
  })

  describe('parity additions', () => {
    it('exposes close, unmount and inputRef, honoring preventUnmountOnClose', async () => {
      const root = ref<{ close: () => void; unmount: () => void; inputRef: HTMLInputElement }>()
      const onOpenChange = vi.fn(
        (open: boolean, details: Autocomplete.AutocompleteOpenChangeEventDetails) => {
          if (!open) details.preventUnmountOnClose?.()
        },
      )
      await render({
        components,
        setup: () => ({ tags, root, onOpenChange, status: '', disabledTag: null }),
        template: `
          <AutocompleteRoot ref="root" :items="tags" name="tag" @open-change="onOpenChange">
            <AutocompleteInput aria-label="Tag" />
            ${popup}
          </AutocompleteRoot>`,
      })
      expect(root.value?.inputRef).toBe(inputEl())
      await userEvent.type(input(), 'f')
      await expect.element(page.getByTestId('popup')).toBeVisible()
      root.value?.close()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'imperative-action' }),
      )
      await expect.element(page.getByTestId('popup')).toHaveAttribute('data-closed', '')
      await new Promise((resolve) => setTimeout(resolve, 50))
      expect(page.getByTestId('popup').element().isConnected).toBe(true)
      root.value?.unmount()
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
    })

    it('accepts a numeric defaultValue', async () => {
      await renderAutocomplete(':default-value="7"')
      await expect.element(input()).toHaveValue('7')
    })

    it('virtualized: navigates the filtered items through useFilteredItems', async () => {
      const VirtualWindow = defineComponent({
        components: { AutocompleteItem: Autocomplete.Item },
        setup: () => ({ filtered: Autocomplete.useFilteredItems<string>() }),
        template: `
          <div role="presentation">
            <AutocompleteItem v-for="(item, index) in filtered.slice(0, 2)" :key="item" :value="item" :index="index">{{ item }}</AutocompleteItem>
            <span data-testid="count">{{ filtered.length }}</span>
          </div>`,
      })
      const words = ['alpha', 'beta', 'gamma', 'delta', 'epsilon']
      await render({
        components: { ...components, VirtualWindow },
        setup: () => ({ words }),
        template: `
          <AutocompleteRoot virtualized :items="words">
            <AutocompleteInput aria-label="Tag" />
            <AutocompletePortal><AutocompletePositioner><AutocompletePopup>
              <AutocompleteList><VirtualWindow /></AutocompleteList>
            </AutocompletePopup></AutocompletePositioner></AutocompletePortal>
          </AutocompleteRoot>`,
      })
      await userEvent.type(input(), 'a')
      await expect.element(page.getByTestId('count')).toHaveTextContent('4')
      expect(optionCount()).toBe(2)
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(highlightedText).toBe('alpha')
      await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{Enter}')
      await expect.element(input()).toHaveValue('delta')
    })

    it('grid: moves between cells and rows with Autocomplete.Row', async () => {
      await render({
        components: { ...components, AutocompleteRow: Autocomplete.Row },
        setup: () => ({
          rows: [
            ['a', 'b'],
            ['c', 'd'],
          ],
        }),
        template: `
          <AutocompleteRoot grid>
            <AutocompleteInput aria-label="Tag" />
            <AutocompletePortal><AutocompletePositioner><AutocompletePopup>
              <AutocompleteList>
                <AutocompleteRow v-for="row in rows" :key="row[0]">
                  <AutocompleteItem v-for="cell in row" :key="cell" :value="cell">{{ cell }}</AutocompleteItem>
                </AutocompleteRow>
              </AutocompleteList>
            </AutocompletePopup></AutocompletePositioner></AutocompletePortal>
          </AutocompleteRoot>`,
      })
      inputEl().focus()
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(page.getByRole('grid')).toBeVisible()
      const highlighted = () =>
        document.querySelector('[role="gridcell"][data-highlighted]')?.textContent?.trim()
      await expect.poll(highlighted).toBe('a')
      await userEvent.keyboard('{ArrowRight}{ArrowDown}')
      expect(highlighted()).toBe('d')
      await userEvent.keyboard('{ArrowLeft}{Enter}')
      await expect.element(input()).toHaveValue('c')
    })

    it('exports Base UI data attribute and CSS variable maps', () => {
      expect(Autocomplete.AutocompleteInputDataAttributes.listEmpty).toBe('data-list-empty')
      expect(Autocomplete.AutocompleteItemDataAttributes).toEqual({
        highlighted: 'data-highlighted',
        disabled: 'data-disabled',
      })
      expect(Autocomplete.AutocompleteTriggerDataAttributes.required).toBe('data-required')
      expect(Object.keys(Autocomplete.AutocompleteTriggerDataAttributes)).not.toContain(
        'placeholder',
      )
      expect(Object.keys(Autocomplete.AutocompleteInputGroupDataAttributes)).not.toContain(
        'placeholder',
      )
      expect(Autocomplete.AutocompletePopupDataAttributes.empty).toBe('data-empty')
      expect(Autocomplete.AutocompletePositionerDataAttributes.anchorHidden).toBe(
        'data-anchor-hidden',
      )
      expect(Autocomplete.AutocompleteArrowDataAttributes.uncentered).toBe('data-uncentered')
      expect(Autocomplete.AutocompleteBackdropDataAttributes.endingStyle).toBe('data-ending-style')
      expect(Autocomplete.AutocompleteClearDataAttributes.visible).toBe('data-visible')
      expect(Autocomplete.AutocompleteSeparatorDataAttributes.orientation).toBe('data-orientation')
      expect(Autocomplete.AutocompletePositionerCssVariables.transformOrigin).toBe(
        '--transform-origin',
      )
    })

    it('Trigger, InputGroup and Item expose no placeholder or selected state', async () => {
      await render({
        components: { ...components, AutocompleteInputGroup: Autocomplete.InputGroup },
        setup: () => ({ tags }),
        template: `
          <AutocompleteRoot :items="tags" default-open>
            <AutocompleteInputGroup data-testid="group" v-slot="group">
              <span data-testid="group-state">{{ Object.keys(group).sort().join(',') }}</span>
              <AutocompleteInput aria-label="Tag" />
              <AutocompleteTrigger data-testid="trigger" v-slot="trigger">
                <span data-testid="trigger-state">{{ Object.keys(trigger).sort().join(',') }}</span>
              </AutocompleteTrigger>
            </AutocompleteInputGroup>
            <AutocompletePortal><AutocompletePositioner><AutocompletePopup>
              <AutocompleteList v-slot="{ item }">
                <AutocompleteItem :value="item" v-slot="state">{{ item.value }}:{{ Object.keys(state).sort().join(',') }}</AutocompleteItem>
              </AutocompleteList>
            </AutocompletePopup></AutocompletePositioner></AutocompletePortal>
          </AutocompleteRoot>`,
      })
      await expect.element(page.getByTestId('trigger')).not.toHaveAttribute('data-placeholder')
      await expect.element(page.getByTestId('group')).not.toHaveAttribute('data-placeholder')
      const keys = 'dirty,disabled,filled,focused,listEmpty,open,popupSide,readOnly,touched,valid'
      expect(page.getByTestId('trigger-state').element().textContent).toBe(keys)
      expect(page.getByTestId('group-state').element().textContent).toBe(keys)
      await expect
        .element(page.getByRole('option', { name: /^feature/ }))
        .toHaveTextContent('feature:disabled,highlighted')
      await expect
        .element(page.getByRole('option', { name: /^feature/ }))
        .not.toHaveAttribute('data-selected')
    })

    it('Value ignores the combobox-only placeholder prop', async () => {
      await render({
        components,
        setup: () => ({ tags }),
        template: `
          <AutocompleteRoot :items="tags">
            <AutocompleteInput aria-label="Tag" />
            <span data-testid="value"><AutocompleteValue placeholder="Nothing" /></span>
          </AutocompleteRoot>`,
      })
      await expect.element(page.getByTestId('value')).toHaveTextContent('')
      await userEvent.type(input(), 'fe')
      await expect.element(page.getByTestId('value')).toHaveTextContent('fe')
    })

    it('useFilter matches with the locale-only filter options', () => {
      const filter = Autocomplete.useFilter({ locale: 'en' })
      expect(filter.contains('Feature', 'eat')).toBe(true)
      expect(filter.startsWith('Feature', 'eat')).toBe(false)
    })
  })

  describe('Base UI input keyboard parity', () => {
    it('Escape on a closed input clears it and lets the event propagate', async () => {
      const onValueChange = vi.fn()
      const onWindowKeydown = vi.fn()
      window.addEventListener('keydown', onWindowKeydown)
      await renderAutocomplete('default-value="fix" @value-change="onValueChange"', {
        onValueChange,
      })
      inputEl().focus()
      await userEvent.keyboard('{Escape}')
      window.removeEventListener('keydown', onWindowKeydown)
      await expect.element(input()).toHaveValue('')
      expect(onValueChange).toHaveBeenLastCalledWith(
        '',
        expect.objectContaining({ reason: 'escape-key' }),
      )
      expect(onWindowKeydown).toHaveBeenCalled()
    })

    it('Enter with the list open and nothing highlighted closes it', async () => {
      await renderAutocomplete()
      await userEvent.type(input(), 'f')
      await expect.element(input()).toHaveAttribute('aria-expanded', 'true')
      await userEvent.keyboard('{Enter}')
      await expect.element(input()).toHaveAttribute('aria-expanded', 'false')
      await expect.element(input()).toHaveValue('f')
    })

    it('the input never autofills and the Root has no autoComplete prop', async () => {
      await renderAutocomplete()
      await expect.element(input()).toHaveAttribute('autocomplete', 'off')
      await expect.element(input()).toHaveAttribute('spellcheck', 'false')
      expect(Object.keys((Autocomplete.Root as { props?: object }).props ?? {})).not.toContain(
        'autoComplete',
      )
    })

    it('readOnly disables inline completion', async () => {
      await renderAutocomplete('read-only mode="inline" open-on-input-click')
      await userEvent.click(input())
      await userEvent.keyboard('{ArrowDown}{ArrowDown}')
      await expect.poll(highlightedText).toBeTruthy()
      await expect.element(input()).toHaveValue('')
    })
  })

  describe('press and Home/End', () => {
    const press = (el: Element) => {
      el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' }))
      el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0 }))
    }

    it('openOnInputClick opens on press with the input-press reason', async () => {
      const onOpenChange = vi.fn()
      await renderAutocomplete('open-on-input-click @open-change="onOpenChange"', { onOpenChange })
      press(inputEl())
      await expect.element(input()).toHaveAttribute('aria-expanded', 'true')
      expect(onOpenChange).toHaveBeenLastCalledWith(
        true,
        expect.objectContaining({ reason: 'input-press' }),
      )
    })

    it('a press does not open by default', async () => {
      await renderAutocomplete()
      press(inputEl())
      await new Promise((resolve) => setTimeout(resolve, 50))
      await expect.element(input()).toHaveAttribute('aria-expanded', 'false')
    })

    it('Home and End move the caret without reaching ancestors', async () => {
      const onParentKeydown = vi.fn()
      await render({
        components,
        setup: () => ({ tags, onParentKeydown }),
        template: `
          <div @keydown="onParentKeydown">
            <AutocompleteRoot :items="tags">
              <AutocompleteInput aria-label="Tag" />
            </AutocompleteRoot>
          </div>`,
      })
      await userEvent.type(input(), 'fix')
      await userEvent.keyboard('{Home}')
      expect(inputEl().selectionStart).toBe(0)
      await userEvent.keyboard('{End}')
      expect(inputEl().selectionStart).toBe(3)
      const keys = onParentKeydown.mock.calls.map(([event]) => (event as KeyboardEvent).key)
      expect(keys).not.toContain('Home')
      expect(keys).not.toContain('End')
    })
  })
})
