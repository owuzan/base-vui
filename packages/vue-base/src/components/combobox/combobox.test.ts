import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { defineComponent, ref } from 'vue'
import * as Combobox from '.'
import * as Dialog from '../dialog'
import * as Field from '../field'
import { Form } from '../form'
import * as Fieldset from '../fieldset'

const components = {
  ComboboxRoot: Combobox.Root,
  ComboboxLabel: Combobox.Label,
  ComboboxInputGroup: Combobox.InputGroup,
  ComboboxInput: Combobox.Input,
  ComboboxTrigger: Combobox.Trigger,
  ComboboxIcon: Combobox.Icon,
  ComboboxClear: Combobox.Clear,
  ComboboxValue: Combobox.Value,
  ComboboxChips: Combobox.Chips,
  ComboboxChip: Combobox.Chip,
  ComboboxChipRemove: Combobox.ChipRemove,
  ComboboxPortal: Combobox.Portal,
  ComboboxBackdrop: Combobox.Backdrop,
  ComboboxPositioner: Combobox.Positioner,
  ComboboxPopup: Combobox.Popup,
  ComboboxArrow: Combobox.Arrow,
  ComboboxList: Combobox.List,
  ComboboxItem: Combobox.Item,
  ComboboxItemIndicator: Combobox.ItemIndicator,
  ComboboxGroup: Combobox.Group,
  ComboboxGroupLabel: Combobox.GroupLabel,
  ComboboxEmpty: Combobox.Empty,
  ComboboxStatus: Combobox.Status,
  ComboboxCollection: Combobox.Collection,
  ComboboxRow: Combobox.Row,
  ComboboxSeparator: Combobox.Separator,
}

const fruits = ['Apple', 'Banana', 'Cherry', 'Grape']

function popupMarkup(listContent = defaultItems) {
  return `
    <ComboboxPortal>
      <ComboboxPositioner data-testid="positioner">
        <ComboboxPopup data-testid="popup">
          <ComboboxEmpty data-testid="empty">No fruits</ComboboxEmpty>
          <ComboboxList data-testid="list" v-slot="{ item }">${listContent}</ComboboxList>
        </ComboboxPopup>
      </ComboboxPositioner>
    </ComboboxPortal>`
}

const defaultItems = `
  <ComboboxItem :value="item" :disabled="item === disabledItem">
    {{ item }}<ComboboxItemIndicator data-testid="indicator">✓</ComboboxItemIndicator>
  </ComboboxItem>`

interface Options {
  rootAttrs?: string
  setup?: Record<string, unknown>
  before?: string
  after?: string
  input?: string
}

function renderCombobox(options: Options = {}) {
  return render({
    components,
    setup: () => ({ fruits, disabledItem: null, ...options.setup }),
    template: `
      ${options.before ?? ''}
      <ComboboxRoot :items="fruits" ${options.rootAttrs ?? ''}>
        <ComboboxInput aria-label="Fruit" data-testid="input" ${options.input ?? ''} />
        <ComboboxTrigger data-testid="trigger" aria-label="Open">▼</ComboboxTrigger>
        <ComboboxClear data-testid="clear" aria-label="Clear">x</ComboboxClear>
        ${popupMarkup()}
      </ComboboxRoot>
      ${options.after ?? ''}`,
  })
}

const input = () => page.getByRole('combobox', { name: 'Fruit' })
const inputEl = () => input().element() as HTMLInputElement
const option = (name: string) => page.getByRole('option', { name, exact: true })
const highlightedText = () =>
  document.querySelector('[role="option"][data-highlighted]')?.textContent?.trim()

describe('Combobox', () => {
  describe('rendering and ARIA', () => {
    it('renders an input with combobox semantics and a listbox when open', async () => {
      await renderCombobox()
      await expect.element(input()).toHaveAttribute('aria-expanded', 'false')
      await expect.element(input()).toHaveAttribute('aria-haspopup', 'listbox')
      await expect.element(input()).toHaveAttribute('aria-autocomplete', 'list')
      await expect.element(input()).toHaveAttribute('autocomplete', 'off')
      expect(document.querySelector('[role="listbox"]')).toBeNull()

      await userEvent.click(input())
      const listbox = page.getByRole('listbox')
      await expect.element(listbox).toBeVisible()
      await expect.element(input()).toHaveAttribute('aria-expanded', 'true')
      expect(inputEl().getAttribute('aria-controls')).toBe(listbox.element().id)
      expect(page.getByRole('option').elements()).toHaveLength(4)
      await expect.element(option('Apple')).toHaveAttribute('aria-selected', 'false')
      expect(page.getByTestId('trigger').element().getAttribute('tabindex')).toBe('-1')
    })

    it('uses aria-activedescendant while focus stays in the input', async () => {
      await renderCombobox()
      await userEvent.click(input())
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(option('Apple')).toHaveAttribute('data-highlighted', '')
      expect(inputEl().getAttribute('aria-activedescendant')).toBe(option('Apple').element().id)
      expect(document.activeElement).toBe(inputEl())
    })

    it('throws a clear error when a part is used outside Root', async () => {
      const Bad = defineComponent({ components, template: '<ComboboxInput />' })
      vi.spyOn(console, 'warn').mockImplementation(() => {})
      await expect(render(Bad)).rejects.toThrow(/must be used within <Combobox.Root>/)
    })

    it('supports as and asChild', async () => {
      await render({
        components,
        setup: () => ({ fruits }),
        template: `
          <ComboboxRoot :items="fruits" default-open>
            <ComboboxInput aria-label="Fruit" />
            <ComboboxTrigger as-child><span data-testid="span-trigger">open</span></ComboboxTrigger>
            <ComboboxPortal><ComboboxPositioner><ComboboxPopup as="section" data-testid="popup">
              <ComboboxList as="ul" v-slot="{ item }"><ComboboxItem as="li" :value="item">{{ item }}</ComboboxItem></ComboboxList>
            </ComboboxPopup></ComboboxPositioner></ComboboxPortal>
          </ComboboxRoot>`,
      })
      await expect.element(page.getByTestId('popup')).toBeVisible()
      expect(page.getByTestId('popup').element().tagName).toBe('SECTION')
      expect(page.getByRole('listbox').element().tagName).toBe('UL')
      expect(option('Apple').element().tagName).toBe('LI')
      expect(page.getByTestId('span-trigger').element().getAttribute('aria-haspopup')).toBe(
        'listbox',
      )
    })
  })

  describe('filtering', () => {
    it('filters items with the default contains filter (case and accent insensitive)', async () => {
      await renderCombobox({ setup: { fruits: [...fruits, 'Açaí'] } })
      await userEvent.type(input(), 'AN')
      await expect.element(option('Banana')).toBeVisible()
      expect(page.getByRole('option').elements()).toHaveLength(1)
      await userEvent.clear(input())
      await userEvent.type(input(), 'acai')
      await expect.element(option('Açaí')).toBeVisible()
    })

    it('shows Empty and data-empty when nothing matches', async () => {
      await renderCombobox()
      await userEvent.type(input(), 'zzz')
      await expect.element(page.getByTestId('empty')).toHaveTextContent('No fruits')
      await expect.element(page.getByTestId('list')).toHaveAttribute('data-empty', '')
      await expect.element(page.getByTestId('popup')).toHaveAttribute('data-empty', '')
      await expect.element(page.getByTestId('positioner')).toHaveAttribute('data-empty', '')
      await expect.element(input()).toHaveAttribute('data-list-empty', '')
      await userEvent.clear(input())
      await userEvent.type(input(), 'a')
      await expect.element(page.getByTestId('empty')).toHaveTextContent('')
      expect(page.getByTestId('empty').element().getAttribute('role')).toBe('status')
    })

    it('supports a custom filter, filter=null, limit and useFilter', async () => {
      const { startsWith } = Combobox.useFilter()
      const filter = ref<unknown>((item: string, query: string) => startsWith(item, query))
      await renderCombobox({
        rootAttrs: ':filter="filter" :limit="limit"',
        setup: { filter, limit: -1 },
      })
      await userEvent.type(input(), 'a')
      await expect.element(option('Apple')).toBeVisible()
      expect(page.getByRole('option').elements()).toHaveLength(1)
      filter.value = null
      await expect.poll(() => page.getByRole('option').elements().length).toBe(4)
    })

    it('applies limit', async () => {
      await renderCombobox({ rootAttrs: ':limit="2"' })
      await userEvent.click(input())
      await expect.poll(() => page.getByRole('option').elements().length).toBe(2)
    })

    it('uses filteredItems when provided', async () => {
      await renderCombobox({ rootAttrs: ':filtered-items="[\'Grape\']"' })
      await userEvent.click(input())
      await expect.poll(() => page.getByRole('option').elements().length).toBe(1)
      await expect.element(option('Grape')).toBeVisible()
    })

    it('filters grouped items rendered with Group, GroupLabel and Collection', async () => {
      const groups = [
        { value: 'Fruits', items: ['Apple', 'Banana'] },
        { value: 'Vegetables', items: ['Carrot', 'Pea'] },
      ]
      await render({
        components,
        setup: () => ({ groups }),
        template: `
          <ComboboxRoot :items="groups">
            <ComboboxInput aria-label="Fruit" />
            <ComboboxPortal><ComboboxPositioner><ComboboxPopup>
              <ComboboxList v-slot="{ item: group }">
                <ComboboxGroup :items="group.items" :data-testid="group.value">
                  <ComboboxGroupLabel>{{ group.value }}</ComboboxGroupLabel>
                  <ComboboxCollection v-slot="{ item }">
                    <ComboboxItem :value="item">{{ item }}</ComboboxItem>
                  </ComboboxCollection>
                </ComboboxGroup>
                <ComboboxSeparator />
              </ComboboxList>
            </ComboboxPopup></ComboboxPositioner></ComboboxPortal>
          </ComboboxRoot>`,
      })
      await userEvent.click(input())
      const fruitsGroup = page.getByRole('group', { name: 'Fruits' })
      await expect.element(fruitsGroup).toBeVisible()
      expect(page.getByRole('option').elements()).toHaveLength(4)
      await userEvent.type(input(), 'ca')
      await expect.element(page.getByRole('group', { name: 'Vegetables' })).toBeVisible()
      await expect.element(fruitsGroup).not.toBeInTheDocument()
      expect(page.getByRole('option').elements()).toHaveLength(1)
      await userEvent.keyboard('{ArrowDown}{Enter}')
      await expect.element(input()).toHaveValue('Carrot')
    })

    it('filters static items without the items prop', async () => {
      await render({
        components,
        template: `
          <ComboboxRoot>
            <ComboboxInput aria-label="Fruit" />
            <ComboboxPortal><ComboboxPositioner><ComboboxPopup>
              <ComboboxEmpty data-testid="empty">None</ComboboxEmpty>
              <ComboboxList>
                <ComboboxItem value="Apple">Apple</ComboboxItem>
                <ComboboxItem value="Banana">Banana</ComboboxItem>
              </ComboboxList>
            </ComboboxPopup></ComboboxPositioner></ComboboxPortal>
          </ComboboxRoot>`,
      })
      await userEvent.type(input(), 'ban')
      await expect.element(option('Banana')).toBeVisible()
      await expect.element(option('Apple')).not.toBeInTheDocument()
      await userEvent.type(input(), 'x')
      await expect.element(page.getByTestId('empty')).toHaveTextContent('None')
    })
  })

  describe('keyboard', () => {
    it('ArrowDown opens and highlights the first item, Enter selects and closes', async () => {
      const onValueChange = vi.fn()
      await renderCombobox({ rootAttrs: '@value-change="onValueChange"', setup: { onValueChange } })
      inputEl().focus()
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(page.getByRole('listbox')).toBeVisible()
      await expect.poll(highlightedText).toBe('Apple')
      await userEvent.keyboard('{ArrowDown}{ArrowDown}')
      await expect.poll(highlightedText).toBe('Cherry')
      await userEvent.keyboard('{Enter}')
      await expect.element(input()).toHaveValue('Cherry')
      await expect.element(page.getByRole('listbox')).not.toBeInTheDocument()
      expect(onValueChange).toHaveBeenCalledWith(
        'Cherry',
        expect.objectContaining({ reason: 'item-press' }),
      )
      expect(document.activeElement).toBe(inputEl())
    })

    it('ArrowUp opens and highlights the last item', async () => {
      await renderCombobox()
      inputEl().focus()
      await userEvent.keyboard('{ArrowUp}')
      await expect.poll(highlightedText).toBe('Grape')
    })

    it('loops through the input with loopFocus and skips disabled items', async () => {
      await renderCombobox({ setup: { disabledItem: 'Banana' } })
      inputEl().focus()
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(highlightedText).toBe('Apple')
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(highlightedText).toBe('Cherry')
      await userEvent.keyboard('{ArrowDown}{ArrowDown}')
      await expect.poll(highlightedText).toBe(undefined)
      expect(inputEl().hasAttribute('aria-activedescendant')).toBe(false)
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(highlightedText).toBe('Apple')
      await userEvent.keyboard('{ArrowUp}')
      await expect.poll(highlightedText).toBe(undefined)
      await userEvent.keyboard('{ArrowUp}')
      await expect.poll(highlightedText).toBe('Grape')
    })

    it('stops at the ends when loopFocus is false', async () => {
      await renderCombobox({ rootAttrs: ':loop-focus="false"' })
      inputEl().focus()
      await userEvent.keyboard('{ArrowUp}')
      await expect.poll(highlightedText).toBe('Grape')
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(highlightedText).toBe('Grape')
    })

    it('Escape closes, reverts the input and keeps focus in the input', async () => {
      const onOpenChange = vi.fn()
      await renderCombobox({
        rootAttrs: 'default-value="Apple" @open-change="onOpenChange"',
        setup: { onOpenChange },
      })
      await expect.element(input()).toHaveValue('Apple')
      await userEvent.type(input(), 'zz')
      await expect.element(page.getByTestId('popup')).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      await expect.element(input()).toHaveValue('Apple')
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'escape-key' }),
      )
      expect(document.activeElement).toBe(inputEl())
    })

    it('autoHighlight highlights the first match while typing', async () => {
      await renderCombobox({ rootAttrs: 'auto-highlight' })
      await userEvent.type(input(), 'r')
      await expect.poll(highlightedText).toBe('Cherry')
      await userEvent.keyboard('{Enter}')
      await expect.element(input()).toHaveValue('Cherry')
    })

    it('emits itemHighlighted with keyboard and pointer reasons', async () => {
      const onHighlight = vi.fn()
      await renderCombobox({ rootAttrs: '@item-highlighted="onHighlight"', setup: { onHighlight } })
      inputEl().focus()
      await userEvent.keyboard('{ArrowDown}')
      await expect
        .poll(() => onHighlight.mock.lastCall)
        .toEqual(['Apple', expect.objectContaining({ reason: 'keyboard', index: 0 })])
      await userEvent.hover(option('Cherry'))
      await expect
        .poll(() => onHighlight.mock.lastCall)
        .toEqual(['Cherry', expect.objectContaining({ reason: 'pointer', index: 2 })])
      await expect.element(option('Cherry')).toHaveAttribute('data-highlighted', '')
    })
  })

  describe('pointer', () => {
    it('opens on input click, selects an item on click and closes', async () => {
      await renderCombobox()
      await userEvent.click(input())
      await expect.element(page.getByRole('listbox')).toBeVisible()
      await userEvent.click(option('Banana'))
      await expect.element(input()).toHaveValue('Banana')
      await expect.element(page.getByRole('listbox')).not.toBeInTheDocument()
      expect(document.activeElement).toBe(inputEl())
      await userEvent.click(input())
      await expect.element(option('Banana')).toHaveAttribute('aria-selected', 'true')
      await expect.element(option('Banana')).toHaveAttribute('data-selected', '')
      expect(page.getByRole('option').elements()).toHaveLength(4)
      await expect.element(page.getByTestId('indicator')).toBeVisible()
    })

    it('openOnInputClick=false keeps it closed on click', async () => {
      await renderCombobox({ rootAttrs: ':open-on-input-click="false"' })
      await userEvent.click(input())
      expect(document.querySelector('[role="listbox"]')).toBeNull()
    })

    it('trigger toggles the popup and keeps focus in the input', async () => {
      const onOpenChange = vi.fn()
      await renderCombobox({ rootAttrs: '@open-change="onOpenChange"', setup: { onOpenChange } })
      await userEvent.click(page.getByTestId('trigger'))
      await expect.element(page.getByRole('listbox')).toBeVisible()
      expect(document.activeElement).toBe(inputEl())
      await expect.element(page.getByTestId('trigger')).toHaveAttribute('data-popup-open', '')
      await expect.element(page.getByTestId('trigger')).toHaveAttribute('aria-expanded', 'true')
      await userEvent.click(page.getByTestId('trigger'))
      await expect.element(page.getByRole('listbox')).not.toBeInTheDocument()
      expect(onOpenChange.mock.calls.map((c) => c[1].reason)).toEqual([
        'trigger-press',
        'trigger-press',
      ])
    })

    it('closes on outside press', async () => {
      await renderCombobox({ after: '<button data-testid="outside">outside</button>' })
      await userEvent.click(input())
      await expect.element(page.getByRole('listbox')).toBeVisible()
      await userEvent.click(page.getByTestId('outside'))
      await expect.element(page.getByRole('listbox')).not.toBeInTheDocument()
    })

    it('closes when focus leaves with Tab', async () => {
      await renderCombobox({ after: '<button>next</button>' })
      await userEvent.click(input())
      await expect.element(page.getByRole('listbox')).toBeVisible()
      await userEvent.tab()
      await expect.element(page.getByRole('listbox')).not.toBeInTheDocument()
    })

    it('Clear button resets value and input', async () => {
      const onValueChange = vi.fn()
      await renderCombobox({
        rootAttrs: 'default-value="Apple" @value-change="onValueChange"',
        setup: { onValueChange },
      })
      const clear = page.getByTestId('clear')
      await expect.element(clear).toHaveAttribute('data-visible', '')
      await userEvent.click(clear)
      await expect.element(input()).toHaveValue('')
      expect(onValueChange).toHaveBeenCalledWith(
        null,
        expect.objectContaining({ reason: 'clear-press' }),
      )
      await expect.element(clear).not.toBeInTheDocument()
      expect(document.activeElement).toBe(inputEl())
    })
  })

  describe('state', () => {
    it('is controlled with v-model, v-model:input-value and v-model:open', async () => {
      const value = ref<string | null>('Cherry')
      const inputValue = ref('Cherry')
      const open = ref(false)
      await renderCombobox({
        rootAttrs: 'v-model="value" v-model:input-value="inputValue" v-model:open="open"',
        setup: { value, inputValue, open },
      })
      await expect.element(input()).toHaveValue('Cherry')
      open.value = true
      await expect.element(page.getByRole('listbox')).toBeVisible()
      await userEvent.click(option('Grape'))
      expect(value.value).toBe('Grape')
      expect(inputValue.value).toBe('Grape')
      expect(open.value).toBe(false)
      value.value = 'Apple'
      await expect.element(input()).toHaveValue('Apple')
    })

    it('stays closed when the parent ignores open changes', async () => {
      await renderCombobox({ rootAttrs: ':open="false"' })
      await userEvent.click(input())
      await userEvent.keyboard('{ArrowDown}')
      expect(document.querySelector('[role="listbox"]')).toBeNull()
    })

    it('lets valueChange handlers cancel the change', async () => {
      const onValueChange = (_: unknown, details: Combobox.ComboboxChangeEventDetails) =>
        details.cancel()
      await renderCombobox({ rootAttrs: '@value-change="onValueChange"', setup: { onValueChange } })
      await userEvent.click(input())
      await userEvent.click(option('Apple'))
      await expect.element(option('Apple')).toHaveAttribute('aria-selected', 'false')
    })

    it('supports object items with value/label and isItemEqualToValue', async () => {
      const items = [
        { value: 'fr', label: 'France' },
        { value: 'de', label: 'Germany' },
      ]
      await render({
        components,
        setup: () => ({ items, value: { value: 'de', label: 'Germany' } }),
        template: `
          <form data-testid="form">
            <ComboboxRoot :items="items" :default-value="value" name="country"
              :is-item-equal-to-value="(a, b) => a.value === b.value">
              <ComboboxInput aria-label="Fruit" />
              <ComboboxPortal><ComboboxPositioner><ComboboxPopup>
                <ComboboxList v-slot="{ item }"><ComboboxItem :value="item">{{ item.label }}</ComboboxItem></ComboboxList>
              </ComboboxPopup></ComboboxPositioner></ComboboxPortal>
            </ComboboxRoot>
          </form>`,
      })
      await expect.element(input()).toHaveValue('Germany')
      const form = page.getByTestId('form').element() as HTMLFormElement
      expect(new FormData(form).get('country')).toBe('de')
      await userEvent.click(input())
      await expect.element(option('Germany')).toHaveAttribute('aria-selected', 'true')
      await userEvent.click(option('France'))
      expect(new FormData(form).get('country')).toBe('fr')
    })

    it('exposes Value and Root slot state', async () => {
      await render({
        components,
        setup: () => ({ fruits }),
        template: `
          <ComboboxRoot :items="fruits" default-value="Banana" v-slot="{ open }">
            <span data-testid="state">{{ open ? 'open' : 'closed' }}</span>
            <span data-testid="value"><ComboboxValue placeholder="Pick" /></span>
            <ComboboxInput aria-label="Fruit" />
          </ComboboxRoot>`,
      })
      await expect.element(page.getByTestId('value')).toHaveTextContent('Banana')
      await expect.element(page.getByTestId('state')).toHaveTextContent('closed')
      await userEvent.clear(input())
      await expect.element(page.getByTestId('value')).toHaveTextContent('Pick')
    })
  })

  describe('multiple', () => {
    const multipleTemplate = `
      <form data-testid="form">
        <ComboboxRoot :items="fruits" multiple name="fruits" :default-value="['Apple']" v-model="value">
          <ComboboxChips data-testid="chips">
            <ComboboxValue v-slot="{ value: selected }">
              <ComboboxChip v-for="v in selected" :key="v" :data-testid="'chip-' + v">
                {{ v }}<ComboboxChipRemove :aria-label="'Remove ' + v">x</ComboboxChipRemove>
              </ComboboxChip>
            </ComboboxValue>
            <ComboboxInput aria-label="Fruit" />
          </ComboboxChips>
          ${popupMarkup()}
        </ComboboxRoot>
      </form>`

    function renderMultiple() {
      const value = ref<string[] | undefined>(undefined)
      return {
        value,
        result: render({
          components,
          setup: () => ({ fruits, value, disabledItem: null }),
          template: multipleTemplate,
        }),
      }
    }

    it('toggles items: stays open without a query, closes and clears a typed filter', async () => {
      const { value, result } = renderMultiple()
      await result
      value.value = ['Apple']
      await userEvent.click(input())
      await expect
        .element(page.getByRole('listbox'))
        .toHaveAttribute('aria-multiselectable', 'true')
      await userEvent.click(option('Cherry'))
      expect(value.value).toEqual(['Apple', 'Cherry'])
      await expect.element(page.getByRole('listbox')).toBeVisible()
      await userEvent.click(option('Cherry'))
      await userEvent.type(input(), 'ban')
      await userEvent.click(option('Banana'))
      expect(value.value).toEqual(['Apple', 'Banana'])
      await expect.element(input()).toHaveValue('')
      await expect.element(page.getByRole('listbox')).not.toBeInTheDocument()
      await userEvent.click(input())
      await userEvent.click(option('Apple'))
      expect(value.value).toEqual(['Banana'])
      const form = page.getByTestId('form').element() as HTMLFormElement
      expect(new FormData(form).getAll('fruits')).toEqual(['Banana'])
    })

    it('removes chips with ChipRemove, Backspace and chip keyboard navigation', async () => {
      const { value, result } = renderMultiple()
      await result
      value.value = ['Apple', 'Banana', 'Cherry']
      await userEvent.click(page.getByRole('button', { name: 'Remove Banana' }))
      expect(value.value).toEqual(['Apple', 'Cherry'])
      expect(document.activeElement).toBe(inputEl())
      await userEvent.keyboard('{Backspace}')
      expect(value.value).toEqual(['Apple'])
      value.value = ['Apple', 'Grape']
      await expect.element(page.getByTestId('chip-Grape')).toBeVisible()
      await userEvent.keyboard('{ArrowLeft}')
      await expect.poll(() => document.activeElement).toBe(page.getByTestId('chip-Grape').element())
      await userEvent.keyboard('{ArrowLeft}')
      await expect.poll(() => document.activeElement).toBe(page.getByTestId('chip-Apple').element())
      await userEvent.keyboard('{Delete}')
      expect(value.value).toEqual(['Grape'])
      await expect.poll(() => document.activeElement).toBe(page.getByTestId('chip-Grape').element())
      await userEvent.keyboard('{ArrowRight}')
      await expect.poll(() => document.activeElement).toBe(inputEl())
    })
  })

  describe('disabled and readOnly', () => {
    it('disabled root disables the input and trigger', async () => {
      await renderCombobox({ rootAttrs: 'disabled' })
      await expect.element(input()).toBeDisabled()
      await expect.element(input()).toHaveAttribute('data-disabled', '')
      await expect.element(page.getByTestId('trigger')).toBeDisabled()
      await userEvent.click(page.getByTestId('trigger'), { force: true })
      expect(document.querySelector('[role="listbox"]')).toBeNull()
    })

    it('disabled items cannot be selected', async () => {
      await renderCombobox({ setup: { disabledItem: 'Banana' } })
      await userEvent.click(input())
      await expect.element(option('Banana')).toHaveAttribute('aria-disabled', 'true')
      await expect.element(option('Banana')).toHaveAttribute('data-disabled', '')
      await userEvent.click(option('Banana'), { force: true })
      await expect.element(input()).toHaveValue('')
    })

    it('readOnly opens and browses the popup but locks the value', async () => {
      const onValueChange = vi.fn()
      await renderCombobox({
        rootAttrs: 'read-only default-value="Apple" @value-change="onValueChange"',
        setup: { onValueChange },
      })
      await expect.element(input()).toHaveAttribute('readonly')
      await expect.element(input()).toHaveAttribute('data-readonly', '')
      await expect.element(input()).toHaveAttribute('aria-autocomplete', 'none')
      await userEvent.click(input())
      await expect.element(page.getByRole('listbox')).toBeVisible()
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(highlightedText).toBe('Apple✓')
      await userEvent.keyboard('{Enter}')
      await userEvent.click(option('Cherry'))
      await expect.element(page.getByRole('listbox')).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByRole('listbox')).not.toBeInTheDocument()
      await userEvent.keyboard('{Escape}')
      await userEvent.click(page.getByTestId('clear'), { force: true })
      await expect.element(input()).toHaveValue('Apple')
      expect(onValueChange).not.toHaveBeenCalled()

      await userEvent.click(page.getByTestId('trigger'))
      await expect.element(page.getByRole('listbox')).toBeVisible()
    })
  })

  describe('data attributes and transitions', () => {
    it('sets open/closed, side and align attributes and positioner CSS variables', async () => {
      await renderCombobox()
      await userEvent.click(input())
      const popup = page.getByTestId('popup')
      await expect.element(popup).toHaveAttribute('data-open', '')
      await expect.element(popup).toHaveAttribute('data-side', 'bottom')
      await expect.element(popup).toHaveAttribute('data-align', 'center')
      await expect.element(input()).toHaveAttribute('data-popup-open', '')
      await expect.element(input()).toHaveAttribute('data-popup-side', 'bottom')
      const positioner = page.getByTestId('positioner').element() as HTMLElement
      expect(positioner.style.getPropertyValue('--anchor-width')).toMatch(/px$/)
      expect(positioner.getAttribute('data-side')).toBe('bottom')
    })

    it('runs starting and ending styles and emits openChangeComplete', async () => {
      const onComplete = vi.fn()
      await render({
        components,
        setup: () => ({ fruits, onComplete }),
        template: `
          <ComboboxRoot :items="fruits" @open-change-complete="onComplete">
            <ComboboxInput aria-label="Fruit" />
            <ComboboxPortal><ComboboxPositioner>
              <ComboboxPopup data-testid="popup" class="animated">
                <ComboboxList v-slot="{ item }"><ComboboxItem :value="item">{{ item }}</ComboboxItem></ComboboxList>
              </ComboboxPopup>
            </ComboboxPositioner></ComboboxPortal>
          </ComboboxRoot>`,
      })
      const style = document.createElement('style')
      style.textContent = `.animated { transition: opacity 80ms; }
        .animated[data-starting-style], .animated[data-ending-style] { opacity: 0; }`
      document.head.appendChild(style)
      await userEvent.click(input())
      await expect.poll(() => onComplete.mock.calls).toEqual([[true]])
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('popup')).toHaveAttribute('data-ending-style', '')
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      expect(onComplete).toHaveBeenLastCalledWith(false)
      style.remove()
    })

    it('keepMounted keeps the popup hidden in the DOM', async () => {
      await render({
        components,
        setup: () => ({ fruits }),
        template: `
          <ComboboxRoot :items="fruits">
            <ComboboxInput aria-label="Fruit" />
            <ComboboxPortal keep-mounted><ComboboxPositioner><ComboboxPopup data-testid="popup">
              <ComboboxList v-slot="{ item }"><ComboboxItem :value="item">{{ item }}</ComboboxItem></ComboboxList>
            </ComboboxPopup></ComboboxPositioner></ComboboxPortal>
          </ComboboxRoot>`,
      })
      const popup = page.getByTestId('popup')
      expect(popup.element().hasAttribute('hidden')).toBe(true)
      await expect.element(popup).toHaveAttribute('data-closed', '')
      await userEvent.click(input())
      await expect.element(popup).toBeVisible()
    })
  })

  describe('Label', () => {
    it('names the input and keeps the trigger next to it a plain button', async () => {
      await render({
        components,
        setup: () => ({ fruits }),
        template: `
          <ComboboxRoot :items="fruits">
            <ComboboxLabel>Fruit</ComboboxLabel>
            <ComboboxInputGroup>
              <ComboboxInput />
              <ComboboxTrigger aria-label="Show fruits" />
            </ComboboxInputGroup>
            ${popupMarkup('<ComboboxItem :value="item">{{ item }}</ComboboxItem>')}
          </ComboboxRoot>`,
      })
      const input = page.getByRole('combobox', { name: 'Fruit' })
      await expect.element(input).toBeVisible()
      const trigger = page.getByRole('button', { name: 'Show fruits' })
      await expect.element(trigger).not.toHaveAttribute('id', input.element().id)
      expect(page.getByRole('combobox').elements()).toHaveLength(1)
    })
  })

  describe('input inside popup', () => {
    it('focuses the input on open and returns focus to the trigger', async () => {
      await render({
        components,
        setup: () => ({ fruits }),
        template: `
          <ComboboxRoot :items="fruits">
            <ComboboxLabel>Fruit picker</ComboboxLabel>
            <ComboboxTrigger data-testid="trigger"><ComboboxValue placeholder="Select" /></ComboboxTrigger>
            <ComboboxPortal><ComboboxPositioner><ComboboxPopup>
              <ComboboxInput aria-label="Fruit" />
              <ComboboxList v-slot="{ item }"><ComboboxItem :value="item">{{ item }}</ComboboxItem></ComboboxList>
            </ComboboxPopup></ComboboxPositioner></ComboboxPortal>
          </ComboboxRoot>`,
      })
      const trigger = page.getByTestId('trigger')
      await expect.element(trigger).toHaveAttribute('data-placeholder', '')
      await userEvent.click(trigger)
      await expect
        .poll(() => document.activeElement)
        .toBe(page.getByLabelText('Fruit', { exact: true }).element())
      await userEvent.keyboard('ch{ArrowDown}{Enter}')
      await expect.element(page.getByTestId('trigger')).toHaveTextContent('Cherry')
      await expect.poll(() => document.activeElement).toBe(trigger.element())
    })
  })

  describe('Field integration', () => {
    it('connects label, description, validation, form values and field state', async () => {
      const onFormSubmit = vi.fn()
      await render({
        components: {
          ...components,
          Form,
          FieldRoot: Field.Root,
          FieldLabel: Field.Label,
          FieldDescription: Field.Description,
          FieldError: Field.Error,
        },
        setup: () => ({ fruits, onFormSubmit }),
        template: `
          <Form @form-submit="onFormSubmit">
            <FieldRoot name="fruit" data-testid="field">
              <FieldLabel>Favourite</FieldLabel>
              <ComboboxRoot :items="fruits" required>
                <ComboboxInput data-testid="input" />
                ${popupMarkup('<ComboboxItem :value="item">{{ item }}</ComboboxItem>')}
              </ComboboxRoot>
              <FieldDescription>Pick one</FieldDescription>
              <FieldError data-testid="error" match="valueMissing">Required</FieldError>
            </FieldRoot>
            <button type="submit">Submit</button>
          </Form>`,
      })
      const field = page.getByRole('combobox', { name: 'Favourite' })
      await expect.element(field).toBeVisible()
      const describedBy = field.element().getAttribute('aria-describedby') ?? ''
      expect(document.getElementById(describedBy.split(' ')[0])?.textContent).toBe('Pick one')

      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      await expect.element(page.getByTestId('error')).toHaveTextContent('Required')
      expect(onFormSubmit).not.toHaveBeenCalled()
      await expect.poll(() => document.activeElement).toBe(field.element())
      await expect.element(field).toHaveAttribute('aria-invalid', 'true')
      await expect.element(field).toHaveAttribute('data-focused', '')

      await userEvent.keyboard('{ArrowDown}{Enter}')
      await expect.element(page.getByTestId('error')).not.toBeInTheDocument()
      await expect.element(field).toHaveAttribute('data-dirty', '')
      await expect.element(field).toHaveAttribute('data-filled', '')
      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      expect(onFormSubmit).toHaveBeenCalledWith({ fruit: 'Apple' }, expect.anything())
      await expect.element(field).toHaveAttribute('data-touched', '')
    })

    it('is disabled by Field.Root and Fieldset.Root', async () => {
      await render({
        components: { ...components, FieldRoot: Field.Root, FieldsetRoot: Fieldset.Root },
        setup: () => ({ fruits }),
        template: `
          <FieldRoot disabled><ComboboxRoot :items="fruits"><ComboboxInput aria-label="A" /></ComboboxRoot></FieldRoot>
          <FieldsetRoot disabled><FieldRoot><ComboboxRoot :items="fruits"><ComboboxInput aria-label="B" /></ComboboxRoot></FieldRoot></FieldsetRoot>`,
      })
      await expect.element(page.getByRole('combobox', { name: 'A' })).toBeDisabled()
      await expect.element(page.getByRole('combobox', { name: 'B' })).toBeDisabled()
    })
  })

  describe('layers', () => {
    it('works inside a Dialog: item press and Escape only affect the combobox', async () => {
      await render({
        components: {
          ...components,
          DialogRoot: Dialog.Root,
          DialogPopup: Dialog.Popup,
          DialogPortal: Dialog.Portal,
        },
        setup: () => ({ fruits, disabledItem: null }),
        template: `
          <DialogRoot default-open>
            <DialogPortal>
              <DialogPopup data-testid="dialog">
                <ComboboxRoot :items="fruits">
                  <ComboboxInput aria-label="Fruit" data-testid="input" />
                  ${popupMarkup()}
                </ComboboxRoot>
              </DialogPopup>
            </DialogPortal>
          </DialogRoot>`,
      })
      const dialogInput = page.getByTestId('input')
      await userEvent.click(dialogInput)
      await expect.element(page.getByTestId('popup')).toBeVisible()
      await userEvent.click(page.getByText('Banana'))
      await expect.element(dialogInput).toHaveValue('Banana')
      await expect.element(page.getByTestId('dialog')).toBeVisible()

      await userEvent.click(dialogInput)
      await expect.element(page.getByTestId('popup')).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      await expect.element(page.getByTestId('dialog')).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(dialogInput).toHaveValue('')
      await expect.element(page.getByTestId('dialog')).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('dialog')).not.toBeInTheDocument()
    })

    it('stays open when a toast is clicked', async () => {
      await renderCombobox({
        after:
          '<div data-base-ui-toast-viewport><button data-testid="toast-action">Undo</button></div>',
      })
      await userEvent.click(input())
      await expect.element(page.getByTestId('popup')).toBeVisible()
      await userEvent.click(page.getByTestId('toast-action'))
      await expect.element(page.getByTestId('toast-action')).toHaveFocus()
      await new Promise((resolve) => setTimeout(resolve, 30))
      await expect.element(page.getByTestId('popup')).toBeVisible()
      await expect.element(input()).toHaveAttribute('aria-expanded', 'true')
    })

    it('modal locks page scroll while open', async () => {
      await renderCombobox({ rootAttrs: 'modal' })
      await userEvent.click(input())
      await expect.element(page.getByRole('listbox')).toBeVisible()
      await expect.poll(() => getComputedStyle(document.documentElement).overflow).toBe('hidden')
      await userEvent.keyboard('{Escape}')
      await expect
        .poll(() => getComputedStyle(document.documentElement).overflow)
        .not.toBe('hidden')
    })
  })

  describe('inline list', () => {
    it('navigates and selects without a popup', async () => {
      await render({
        components,
        setup: () => ({ fruits }),
        template: `
          <ComboboxRoot :items="fruits" inline>
            <ComboboxInput aria-label="Fruit" />
            <ComboboxList v-slot="{ item }"><ComboboxItem :value="item">{{ item }}</ComboboxItem></ComboboxList>
          </ComboboxRoot>`,
      })
      await expect.element(option('Apple')).toBeVisible()
      inputEl().focus()
      await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}')
      await expect.element(option('Banana')).toHaveAttribute('aria-selected', 'true')
    })
  })

  describe('grid', () => {
    const gridRows = [
      ['A1', 'A2', 'A3'],
      ['B1', 'B2', 'B3'],
      ['C1', 'C2'],
    ]
    const gridMarkup = `
      <ComboboxPortal><ComboboxPositioner><ComboboxPopup data-testid="popup">
        <ComboboxList data-testid="list">
          <ComboboxRow v-for="row in rows" :key="row[0]">
            <ComboboxItem v-for="cell in row" :key="cell" :value="cell" :disabled="cell === disabledCell">{{ cell }}</ComboboxItem>
          </ComboboxRow>
        </ComboboxList>
      </ComboboxPopup></ComboboxPositioner></ComboboxPortal>`
    const cell = (name: string) => page.getByRole('gridcell', { name, exact: true })
    const highlightedCell = () =>
      document.querySelector('[role="gridcell"][data-highlighted]')?.textContent?.trim()

    function renderGrid(rootAttrs = '', disabledCell: string | null = null) {
      return render({
        components,
        setup: () => ({ rows: gridRows, disabledCell }),
        template: `
          <ComboboxRoot grid ${rootAttrs}>
            <ComboboxInput aria-label="Fruit" />
            ${gridMarkup}
          </ComboboxRoot>`,
      })
    }

    it('renders grid roles and moves between cells and rows with the arrow keys', async () => {
      await renderGrid()
      inputEl().focus()
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(page.getByRole('grid')).toBeVisible()
      await expect.element(input()).toHaveAttribute('aria-haspopup', 'grid')
      expect(document.querySelectorAll('[role="row"]')).toHaveLength(3)
      await expect.poll(highlightedCell).toBe('A1')
      await userEvent.keyboard('{ArrowRight}')
      expect(highlightedCell()).toBe('A2')
      await userEvent.keyboard('{ArrowDown}')
      expect(highlightedCell()).toBe('B2')
      await userEvent.keyboard('{ArrowRight}{ArrowRight}')
      expect(highlightedCell()).toBe('B1')
      await userEvent.keyboard('{ArrowLeft}')
      expect(highlightedCell()).toBe('B3')
      await userEvent.keyboard('{ArrowDown}')
      expect(highlightedCell()).toBe('C2')
      await userEvent.keyboard('{ArrowUp}{ArrowUp}')
      expect(highlightedCell()).toBe('A2')
      await expect
        .element(input())
        .toHaveAttribute('aria-activedescendant', cell('A2').element().id)
      await userEvent.keyboard('{Enter}')
      await expect.element(input()).toHaveValue('A2')
    })

    it('leaves ArrowLeft/ArrowRight to the caret until a cell is highlighted', async () => {
      await renderGrid()
      await userEvent.click(input())
      await userEvent.keyboard('ab{ArrowLeft}')
      expect(inputEl().selectionStart).toBe(1)
      expect(highlightedCell()).toBeUndefined()
    })

    it('loops back to the input and skips disabled cells; loopFocus=false stops at the edges', async () => {
      await renderGrid('', 'B1')
      inputEl().focus()
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(highlightedCell).toBe('A1')
      await userEvent.keyboard('{ArrowDown}')
      expect(highlightedCell()).toBe('B2')
      await userEvent.keyboard('{ArrowDown}{ArrowDown}')
      expect(highlightedCell()).toBeUndefined()
      await userEvent.keyboard('{ArrowUp}')
      expect(highlightedCell()).toBe('C2')
    })

    it('stops at the edges with loopFocus=false', async () => {
      await renderGrid(':loop-focus="false"')
      inputEl().focus()
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(highlightedCell).toBe('A1')
      await userEvent.keyboard('{ArrowLeft}{ArrowUp}')
      expect(highlightedCell()).toBe('A1')
      await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}')
      expect(highlightedCell()).toBe('A3')
    })

    it('works inside a Dialog: Escape closes only the grid popup', async () => {
      await render({
        components: {
          ...components,
          DialogRoot: Dialog.Root,
          DialogPopup: Dialog.Popup,
          DialogPortal: Dialog.Portal,
        },
        setup: () => ({ rows: gridRows, disabledCell: null }),
        template: `
          <DialogRoot default-open>
            <DialogPortal>
              <DialogPopup data-testid="dialog">
                <ComboboxRoot grid>
                  <ComboboxInput aria-label="Fruit" data-testid="input" />
                  ${gridMarkup}
                </ComboboxRoot>
              </DialogPopup>
            </DialogPortal>
          </DialogRoot>`,
      })
      const dialogInput = page.getByTestId('input')
      await userEvent.click(dialogInput)
      await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowRight}')
      await expect.poll(highlightedCell).toBe('B2')
      await userEvent.keyboard('{Enter}')
      await expect.element(dialogInput).toHaveValue('B2')
      await expect.element(page.getByTestId('dialog')).toBeVisible()
      await userEvent.click(dialogInput)
      await expect.element(page.getByTestId('popup')).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      await expect.element(page.getByTestId('dialog')).toBeVisible()
    })
  })

  describe('createItems', () => {
    const users = [
      { id: 'u1', name: 'Ada' },
      { id: 'u2', name: 'Grace' },
      { id: 'u3', name: 'Linus' },
    ]
    const userItems = Combobox.createItems(users, {
      getValue: (user) => user.id,
      getLabel: (user) => user.name,
    })

    it('selects derived ids while rendering and filtering the source items', async () => {
      const value = ref<string | null>('u3')
      const filter = vi.fn(Combobox.createFilter().contains)
      await render({
        components,
        setup: () => ({ items: userItems, value, filter }),
        template: `
          <ComboboxRoot :items="items" v-model="value" :filter="filter">
            <ComboboxInput aria-label="Fruit" />
            <span data-testid="value"><ComboboxValue /></span>
            <ComboboxPortal><ComboboxPositioner><ComboboxPopup>
              <ComboboxList v-slot="{ item }">
                <ComboboxItem :value="item.id">{{ item.name }}</ComboboxItem>
              </ComboboxList>
            </ComboboxPopup></ComboboxPositioner></ComboboxPortal>
          </ComboboxRoot>`,
      })
      await expect.element(input()).toHaveValue('Linus')
      await expect.element(page.getByTestId('value')).toHaveTextContent('Linus')
      await userEvent.clear(input())
      await userEvent.type(input(), 'gr')
      await expect.element(option('Grace')).toBeVisible()
      expect(document.querySelectorAll('[role="option"]')).toHaveLength(1)
      expect(filter).toHaveBeenCalledWith(users[0], 'gr', expect.any(Function))
      await userEvent.click(option('Grace'))
      expect(value.value).toBe('u2')
      await expect.element(input()).toHaveValue('Grace')
      await expect.element(page.getByTestId('value')).toHaveTextContent('Grace')
    })

    it('resolves labels of selected values found only in filteredItems', async () => {
      const value = ref<string | null>(null)
      const known = Combobox.createItems(users.slice(0, 1), {
        getValue: (user) => user.id,
        getLabel: (user) => user.name,
      })
      await render({
        components,
        setup: () => ({ items: known, results: users.slice(1), value }),
        template: `
          <ComboboxRoot :items="items" :filtered-items="results" v-model="value">
            <ComboboxInput aria-label="Fruit" />
            <ComboboxPortal><ComboboxPositioner><ComboboxPopup>
              <ComboboxList v-slot="{ item }">
                <ComboboxItem :value="item.id">{{ item.name }}</ComboboxItem>
              </ComboboxList>
            </ComboboxPopup></ComboboxPositioner></ComboboxPortal>
          </ComboboxRoot>`,
      })
      await userEvent.click(input())
      await userEvent.click(option('Linus'))
      expect(value.value).toBe('u3')
      await expect.element(input()).toHaveValue('Linus')
    })
  })

  describe('virtualized', () => {
    const many = Array.from({ length: 10 }, (_, index) => `Item ${index}`)
    const VirtualWindow = defineComponent({
      components: { ComboboxItem: Combobox.Item },
      setup: () => ({ filtered: Combobox.useFilteredItems<string>() }),
      template: `
        <div role="presentation">
          <ComboboxItem v-for="(item, index) in filtered.slice(0, 3)" :key="item" :value="item" :index="index">{{ item }}</ComboboxItem>
          <span data-testid="count">{{ filtered.length }}</span>
        </div>`,
    })

    it('navigates by filtered index and selects items that are not rendered', async () => {
      const onHighlight = vi.fn()
      await render({
        components: { ...components, VirtualWindow },
        setup: () => ({ many, onHighlight }),
        template: `
          <ComboboxRoot virtualized :items="many" @item-highlighted="onHighlight">
            <ComboboxInput aria-label="Fruit" />
            <ComboboxPortal><ComboboxPositioner><ComboboxPopup>
              <ComboboxList><VirtualWindow /></ComboboxList>
            </ComboboxPopup></ComboboxPositioner></ComboboxPortal>
          </ComboboxRoot>`,
      })
      inputEl().focus()
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(page.getByTestId('count')).toHaveTextContent('10')
      expect(document.querySelectorAll('[role="option"]')).toHaveLength(3)
      await expect.poll(highlightedText).toBe('Item 0')
      await expect
        .element(input())
        .toHaveAttribute('aria-activedescendant', option('Item 0').element().id)
      await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}')
      expect(onHighlight).toHaveBeenLastCalledWith(
        'Item 4',
        expect.objectContaining({ reason: 'keyboard', index: 4 }),
      )
      expect(highlightedText()).toBeUndefined()
      expect(inputEl().hasAttribute('aria-activedescendant')).toBe(false)
      await userEvent.keyboard('{Enter}')
      await expect.element(input()).toHaveValue('Item 4')
      await userEvent.clear(input())
      await userEvent.type(input(), 'item 7')
      await expect.element(page.getByTestId('count')).toHaveTextContent('1')
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(highlightedText).toBe('Item 7')
    })
  })

  describe('actions and events', () => {
    it('exposes close/unmount and holds the popup with preventUnmountOnClose', async () => {
      const root = ref<{ close: () => void; unmount: () => void; inputRef: HTMLInputElement }>()
      const onComplete = vi.fn()
      const onOpenChange = vi.fn(
        (open: boolean, details: Combobox.ComboboxOpenChangeEventDetails) => {
          if (!open) details.preventUnmountOnClose?.()
        },
      )
      await render({
        components,
        setup: () => ({ fruits, root, onComplete, onOpenChange }),
        template: `
          <ComboboxRoot ref="root" :items="fruits" name="fruit" default-value="Cherry"
            @open-change="onOpenChange" @open-change-complete="onComplete">
            <ComboboxInput aria-label="Fruit" />
            <ComboboxPortal><ComboboxPositioner><ComboboxPopup data-testid="popup">
              <ComboboxList v-slot="{ item }"><ComboboxItem :value="item">{{ item }}</ComboboxItem></ComboboxList>
            </ComboboxPopup></ComboboxPositioner></ComboboxPortal>
          </ComboboxRoot>`,
      })
      expect(root.value?.inputRef).toBeInstanceOf(HTMLInputElement)
      expect(root.value?.inputRef.name).toBe('fruit')
      expect(root.value?.inputRef.value).toBe('Cherry')
      await userEvent.click(input())
      await expect.poll(() => onComplete.mock.calls).toEqual([[true]])
      root.value?.close()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'imperative-action' }),
      )
      await expect.element(page.getByTestId('popup')).toHaveAttribute('data-closed', '')
      await new Promise((resolve) => setTimeout(resolve, 50))
      expect(page.getByTestId('popup').element().isConnected).toBe(true)
      expect(onComplete).toHaveBeenCalledTimes(1)
      root.value?.unmount()
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      expect(onComplete).toHaveBeenLastCalledWith(false)
    })

    it('sets data-instant for trigger opens and dismissals', async () => {
      await render({
        components,
        setup: () => ({ fruits }),
        template: `
          <ComboboxRoot :items="fruits">
            <ComboboxInput aria-label="Fruit" />
            <ComboboxTrigger aria-label="Open">v</ComboboxTrigger>
            <ComboboxPortal keep-mounted><ComboboxPositioner data-testid="positioner"><ComboboxPopup data-testid="popup">
              <ComboboxList v-slot="{ item }"><ComboboxItem :value="item">{{ item }}</ComboboxItem></ComboboxList>
            </ComboboxPopup></ComboboxPositioner></ComboboxPortal>
          </ComboboxRoot>`,
      })
      await userEvent.click(page.getByRole('button', { name: 'Open' }))
      await expect.element(page.getByTestId('popup')).toHaveAttribute('data-instant', 'click')
      await expect.element(page.getByTestId('positioner')).toHaveAttribute('data-instant', 'click')
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('popup')).toHaveAttribute('data-instant', 'dismiss')
      await userEvent.click(input())
      expect(page.getByTestId('popup').element().hasAttribute('data-instant')).toBe(false)
    })

    it('reports isItemPress on the multiple input clear and keeps the filter when the close is canceled', async () => {
      const onInputValueChange = vi.fn()
      const keepOpen = ref(false)
      const onOpenChange = (open: boolean, details: Combobox.ComboboxOpenChangeEventDetails) => {
        if (!open && keepOpen.value && details.reason === 'item-press') details.cancel()
      }
      const value = ref<string[]>([])
      await render({
        components,
        setup: () => ({ fruits, value, onInputValueChange, onOpenChange, disabledItem: null }),
        template: `
          <ComboboxRoot :items="fruits" multiple v-model="value"
            @input-value-change="onInputValueChange" @open-change="onOpenChange">
            <ComboboxInput aria-label="Fruit" />
            ${popupMarkup()}
          </ComboboxRoot>`,
      })
      await userEvent.type(input(), 'ch')
      await userEvent.click(option('Cherry'))
      expect(value.value).toEqual(['Cherry'])
      expect(onInputValueChange).toHaveBeenLastCalledWith(
        '',
        expect.objectContaining({ reason: 'input-clear', isItemPress: true }),
      )
      keepOpen.value = true
      await userEvent.type(input(), 'ap')
      await userEvent.click(option('Apple'))
      expect(value.value).toEqual(['Cherry', 'Apple'])
      await expect.element(input()).toHaveValue('ap')
      await expect.element(page.getByRole('listbox')).toBeVisible()
    })
  })

  describe('parity details', () => {
    it('Value shows the label of a null item instead of the placeholder', async () => {
      await render({
        components,
        setup: () => ({
          items: [
            { value: null, label: 'None' },
            { value: 'a', label: 'Alpha' },
          ],
        }),
        template: `
          <ComboboxRoot :items="items">
            <span data-testid="value"><ComboboxValue placeholder="Pick one" /></span>
          </ComboboxRoot>`,
      })
      await expect.element(page.getByTestId('value')).toHaveTextContent('None')
    })

    it('Value renders a rich placeholder from the placeholder slot', async () => {
      const selected = ref<string | null>(null)
      await render({
        components,
        setup: () => ({ fruits, selected }),
        template: `
          <ComboboxRoot :items="fruits" v-model="selected">
            <span data-testid="value">
              <ComboboxValue><template #placeholder><em>Pick a fruit</em></template></ComboboxValue>
            </span>
          </ComboboxRoot>`,
      })
      await expect.element(page.getByTestId('value')).toHaveTextContent('Pick a fruit')
      expect(page.getByTestId('value').element().querySelector('em')).not.toBeNull()
      selected.value = 'Cherry'
      await expect.element(page.getByTestId('value')).toHaveTextContent('Cherry')
    })

    it('ItemIndicator carries data-selected while its item is selected', async () => {
      await renderCombobox({ rootAttrs: 'default-value="Banana"' })
      await userEvent.click(input())
      const indicator = option('Banana').element().querySelector('[data-testid="indicator"]')
      expect(indicator?.hasAttribute('data-selected')).toBe(true)
      const unselected = option('Apple').element().querySelector('[data-testid="indicator"]')
      expect(unselected).toBeNull()
    })

    it('accepts a numeric defaultInputValue and exposes InputGroup and Chip state', async () => {
      await render({
        components,
        setup: () => ({ fruits }),
        template: `
          <ComboboxRoot :items="fruits" multiple read-only :default-value="['Apple']" :default-input-value="42">
            <ComboboxInputGroup v-slot="state">
              <span data-testid="group-state">{{ state.placeholder }}-{{ state.readOnly }}-{{ state.touched }}</span>
              <ComboboxChips>
                <ComboboxChip data-testid="chip" v-slot="chip">Apple {{ chip.readOnly }}</ComboboxChip>
              </ComboboxChips>
              <ComboboxInput aria-label="Fruit" />
            </ComboboxInputGroup>
          </ComboboxRoot>`,
      })
      await expect.element(input()).toHaveValue('42')
      await expect.element(page.getByTestId('group-state')).toHaveTextContent('false-true-false')
      await expect.element(page.getByTestId('chip')).toHaveAttribute('data-readonly', '')
      await expect.element(page.getByTestId('chip')).toHaveTextContent('Apple true')
    })

    it('useFilter keeps every item visible while the query equals the selected label', () => {
      const single = Combobox.createFilter({ value: 'Apple' })
      expect(single.contains('Banana', 'Apple')).toBe(true)
      expect(single.contains('Banana', 'App')).toBe(false)
      const multi = Combobox.createFilter({ value: 'Apple', multiple: true })
      expect(multi.contains('Banana', 'Apple')).toBe(false)
    })

    it('exports Base UI data attribute and CSS variable maps', () => {
      expect(Combobox.ComboboxTriggerDataAttributes.placeholder).toBe('data-placeholder')
      expect(Combobox.ComboboxInputGroupDataAttributes.listEmpty).toBe('data-list-empty')
      expect(Combobox.ComboboxItemDataAttributes.selected).toBe('data-selected')
      expect(Combobox.ComboboxChipDataAttributes.readonly).toBe('data-readonly')
      expect(Combobox.ComboboxChipRemoveDataAttributes.disabled).toBe('data-disabled')
      expect(Combobox.ComboboxListDataAttributes.empty).toBe('data-empty')
      expect(Combobox.ComboboxPopupDataAttributes.instant).toBe('data-instant')
      expect(Combobox.ComboboxClearDataAttributes.visible).toBe('data-visible')
      expect(Combobox.ComboboxArrowDataAttributes.uncentered).toBe('data-uncentered')
      expect(Combobox.ComboboxPositionerCssVariables.anchorWidth).toBe('--anchor-width')
      expect(Object.keys(Combobox.ComboboxInputDataAttributes)).not.toContain('placeholder')
    })

    it('exposes ComboboxChipRemoveState as the ChipRemove slot props', async () => {
      const states: Combobox.ComboboxChipRemoveState[] = []
      const record = (state: Combobox.ComboboxChipRemoveState) => {
        states.push(state)
        return 'x'
      }
      await render({
        components,
        setup: () => ({ record }),
        template: `
          <ComboboxRoot multiple :items="['Apple']" :default-value="['Apple']" read-only>
            <ComboboxChips>
              <ComboboxChip>Apple<ComboboxChipRemove v-slot="state">{{ record(state) }}</ComboboxChipRemove></ComboboxChip>
              <ComboboxInput aria-label="Fruit" />
            </ComboboxChips>
          </ComboboxRoot>`,
      })
      expect(states.at(-1)).toEqual({ disabled: true })
    })

    it('renders Icon with the default glyph and no data attributes', async () => {
      await render({
        components,
        setup: () => ({ fruits }),
        template: `
          <ComboboxRoot :items="fruits" default-open>
            <ComboboxInput aria-label="Fruit" />
            <ComboboxIcon data-testid="icon" />
          </ComboboxRoot>`,
      })
      const icon = page.getByTestId('icon').element()
      expect(icon.textContent).toBe('▼')
      expect(icon.getAttribute('aria-hidden')).toBe('true')
      expect(icon.getAttributeNames().filter((name) => name.startsWith('data-'))).toEqual([
        'data-testid',
      ])
    })
  })

  describe('Base UI input keyboard parity', () => {
    it('Escape on a closed input clears the input and the selection', async () => {
      const onValueChange = vi.fn()
      const onInputValueChange = vi.fn()
      await renderCombobox({
        rootAttrs:
          'default-value="Apple" @value-change="onValueChange" @input-value-change="onInputValueChange"',
        setup: { onValueChange, onInputValueChange },
      })
      inputEl().focus()
      await userEvent.keyboard('{Escape}')
      await expect.element(input()).toHaveValue('')
      expect(onValueChange).toHaveBeenLastCalledWith(
        null,
        expect.objectContaining({ reason: 'escape-key' }),
      )
      expect(onInputValueChange).toHaveBeenLastCalledWith(
        '',
        expect.objectContaining({ reason: 'escape-key' }),
      )
    })

    it('Escape on a closed multiple input clears every chip', async () => {
      const onValueChange = vi.fn()
      await renderCombobox({
        rootAttrs: `multiple :default-value="['Apple', 'Cherry']" @value-change="onValueChange"`,
        setup: { onValueChange },
      })
      inputEl().focus()
      await userEvent.keyboard('{Escape}')
      expect(onValueChange).toHaveBeenLastCalledWith(
        [],
        expect.objectContaining({ reason: 'escape-key' }),
      )
    })

    it('Enter with the popup open and nothing highlighted closes it and lets the form submit', async () => {
      const onSubmit = vi.fn((event: Event) => event.preventDefault())
      await render({
        components,
        setup: () => ({ fruits, onSubmit }),
        template: `
          <form @submit="onSubmit">
            <ComboboxRoot :items="fruits">
              <ComboboxInput aria-label="Fruit" />
              ${popupMarkup('<ComboboxItem :value="item">{{ item }}</ComboboxItem>')}
            </ComboboxRoot>
            <button type="submit">Go</button>
          </form>`,
      })
      await userEvent.click(input())
      await expect.element(input()).toHaveAttribute('aria-expanded', 'true')
      await userEvent.keyboard('{Enter}')
      await expect.element(input()).toHaveAttribute('aria-expanded', 'false')
      expect(onSubmit).toHaveBeenCalledTimes(1)
    })

    it('Space on an empty input selects the highlighted item, and types otherwise', async () => {
      await renderCombobox()
      await userEvent.click(input())
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(highlightedText).toBe('Apple')
      await userEvent.keyboard(' ')
      await expect.element(input()).toHaveValue('Apple')
      await expect.element(page.getByRole('listbox')).not.toBeInTheDocument()

      await userEvent.clear(input())
      await userEvent.type(input(), 'a ')
      await expect.element(input()).toHaveValue('a ')
    })

    it('the visible input never autofills; autoComplete goes to the hidden input', async () => {
      await renderCombobox({ rootAttrs: 'name="fruit" auto-complete="country-name"' })
      await expect.element(input()).toHaveAttribute('autocomplete', 'off')
      await expect.element(input()).toHaveAttribute('spellcheck', 'false')
      await expect.element(input()).toHaveAttribute('autocorrect', 'off')
      await expect.element(input()).toHaveAttribute('autocapitalize', 'none')
      const hidden = document.querySelector('input[name="fruit"]') as HTMLInputElement
      expect(hidden.getAttribute('autocomplete')).toBe('country-name')
    })

    it('matches browser autofill of the hidden input to a registered value', async () => {
      const onValueChange = vi.fn()
      await renderCombobox({
        rootAttrs: 'name="fruit" @value-change="onValueChange"',
        setup: { onValueChange },
      })
      const hidden = document.querySelector('input[name="fruit"]') as HTMLInputElement
      hidden.value = 'cherry'
      hidden.dispatchEvent(new Event('input', { bubbles: true }))
      await expect.element(input()).toHaveValue('Cherry')
      expect(onValueChange).toHaveBeenLastCalledWith(
        'Cherry',
        expect.objectContaining({ reason: 'none' }),
      )
      await expect.poll(() => hidden.value).toBe('Cherry')
    })

    it('a trigger controlling an input inside the popup is the combobox', async () => {
      await render({
        components,
        setup: () => ({ fruits }),
        template: `
          <ComboboxRoot :items="fruits" required read-only>
            <ComboboxTrigger data-testid="trigger">Pick</ComboboxTrigger>
            <ComboboxPortal><ComboboxPositioner><ComboboxPopup data-testid="popup">
              <ComboboxInput aria-label="Search" />
              <ComboboxList v-slot="{ item }"><ComboboxItem :value="item">{{ item }}</ComboboxItem></ComboboxList>
            </ComboboxPopup></ComboboxPositioner></ComboboxPortal>
          </ComboboxRoot>`,
      })
      const trigger = page.getByTestId('trigger')
      await expect.element(trigger).toHaveAttribute('role', 'combobox')
      await expect.element(trigger).toHaveAttribute('aria-haspopup', 'dialog')
      await expect.element(trigger).toHaveAttribute('tabindex', '0')
      await expect.element(trigger).toHaveAttribute('aria-required', 'true')
      await expect.element(trigger).toHaveAttribute('aria-readonly', 'true')
      await userEvent.click(trigger)
      const popup = page.getByTestId('popup')
      await expect.element(popup).toHaveAttribute('role', 'dialog')
      const popupId = popup.element().id
      expect(popupId).toMatch(/-popup$/)
      await expect.element(trigger).toHaveAttribute('aria-controls', popupId)
    })

    it('waits for an IME composition to commit before filtering', async () => {
      await renderCombobox()
      const el = inputEl()
      el.focus()
      el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
      el.value = 'ch'
      el.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }))
      await expect.element(page.getByRole('listbox')).toBeVisible()
      await expect.element(input()).toHaveValue('ch')
      expect(page.getByRole('option').elements()).toHaveLength(4)
      el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: 'ch' }))
      await expect.poll(() => page.getByRole('option').elements().length).toBe(1)
      await expect.element(input()).toHaveValue('ch')
    })

    it('ArrowDown on the trigger opens with list-navigation and focuses the input', async () => {
      const onOpenChange = vi.fn()
      await renderCombobox({ rootAttrs: '@open-change="onOpenChange"', setup: { onOpenChange } })
      ;(page.getByTestId('trigger').element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(page.getByRole('listbox')).toBeVisible()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        true,
        expect.objectContaining({ reason: 'list-navigation' }),
      )
      expect(document.activeElement).toBe(inputEl())
    })

    it('typing on a closed single-select trigger selects a matching item', async () => {
      const onValueChange = vi.fn()
      await render({
        components,
        setup: () => ({ fruits, onValueChange }),
        template: `
          <ComboboxRoot :items="fruits" @value-change="onValueChange">
            <ComboboxTrigger data-testid="trigger"><ComboboxValue placeholder="Pick" /></ComboboxTrigger>
            <ComboboxPortal><ComboboxPositioner><ComboboxPopup>
              <ComboboxInput aria-label="Search" />
              <ComboboxList v-slot="{ item }"><ComboboxItem :value="item">{{ item }}</ComboboxItem></ComboboxList>
            </ComboboxPopup></ComboboxPositioner></ComboboxPortal>
          </ComboboxRoot>`,
      })
      const trigger = page.getByTestId('trigger')
      ;(trigger.element() as HTMLElement).focus()
      await userEvent.keyboard('c')
      await expect.element(trigger).toHaveTextContent('Cherry')
      expect(onValueChange).toHaveBeenLastCalledWith(
        'Cherry',
        expect.objectContaining({ reason: 'none' }),
      )
      expect(document.querySelector('[role="listbox"]')).toBeNull()
    })

    it('a trigger next to an external input stays a listbox button', async () => {
      await renderCombobox({ rootAttrs: 'read-only grid' })
      const trigger = page.getByTestId('trigger')
      expect(trigger.element().getAttribute('role')).toBeNull()
      await expect.element(trigger).toHaveAttribute('aria-haspopup', 'listbox')
      await expect.element(trigger).toHaveAttribute('tabindex', '-1')
      expect(trigger.element().hasAttribute('aria-readonly')).toBe(false)
    })
  })

  describe('press interactions', () => {
    const press = (el: Element, pointerType = 'mouse') => {
      el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType }))
      el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0 }))
    }

    it('opens from the input on press, before click', async () => {
      const onOpenChange = vi.fn()
      await renderCombobox({ rootAttrs: '@open-change="onOpenChange"', setup: { onOpenChange } })
      press(inputEl())
      await expect.element(page.getByRole('listbox')).toBeVisible()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        true,
        expect.objectContaining({ reason: 'input-press' }),
      )
    })

    it('delays a touch press on the input by 100 ms', async () => {
      await renderCombobox()
      press(inputEl(), 'touch')
      await new Promise((resolve) => setTimeout(resolve, 40))
      expect(document.querySelector('[role="listbox"]')).toBeNull()
      await expect.element(page.getByRole('listbox')).toBeVisible()
    })

    it('does not reopen from a pending touch press after typing selected and closed', async () => {
      await renderCombobox()
      press(inputEl(), 'touch')
      await userEvent.type(inputEl(), 'a')
      await expect.element(page.getByRole('listbox')).toBeVisible()
      await userEvent.keyboard('{ArrowDown}{Enter}')
      await expect.element(page.getByRole('listbox')).not.toBeInTheDocument()
      await new Promise((resolve) => setTimeout(resolve, 150))
      expect(document.querySelector('[role="listbox"]')).toBeNull()
    })

    it('opens from the trigger on press and ignores the following click', async () => {
      const onOpenChange = vi.fn()
      await renderCombobox({ rootAttrs: '@open-change="onOpenChange"', setup: { onOpenChange } })
      const trigger = page.getByTestId('trigger').element()
      press(trigger)
      await expect.element(page.getByRole('listbox')).toBeVisible()
      expect(document.activeElement).toBe(inputEl())
      trigger.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
      await new Promise((resolve) => requestAnimationFrame(resolve))
      await expect.element(page.getByRole('listbox')).toBeVisible()
      expect(onOpenChange).toHaveBeenCalledTimes(1)
    })

    it('a keyboard click on the trigger still toggles', async () => {
      await renderCombobox()
      page
        .getByTestId('trigger')
        .element()
        .dispatchEvent(new MouseEvent('click', { bubbles: true }))
      await expect.element(page.getByRole('listbox')).toBeVisible()
    })

    it('keeps the popup open when the page scrolls between press and release', async () => {
      await render({
        components,
        setup: () => ({ fruits }),
        template: `
          <ComboboxRoot :items="fruits">
            <ComboboxTrigger data-testid="trigger">Pick</ComboboxTrigger>
            <ComboboxPortal><ComboboxPositioner><ComboboxPopup data-testid="popup">
              <ComboboxInput aria-label="Fruit" />
              <ComboboxList v-slot="{ item }"><ComboboxItem :value="item">{{ item }}</ComboboxItem></ComboboxList>
            </ComboboxPopup></ComboboxPositioner></ComboboxPortal>
          </ComboboxRoot>`,
      })
      const trigger = page.getByTestId('trigger').element() as HTMLElement
      const rect = trigger.getBoundingClientRect()
      const point = { clientX: rect.left + 4, clientY: rect.top + 4, bubbles: true, button: 0 }
      trigger.dispatchEvent(new PointerEvent('pointerdown', { ...point, pointerType: 'mouse' }))
      trigger.dispatchEvent(new MouseEvent('mousedown', { ...point, detail: 1 }))
      await expect.element(page.getByTestId('popup')).toBeVisible()
      trigger.style.marginTop = '200px'
      document.body.dispatchEvent(new MouseEvent('mouseup', point))
      await new Promise((resolve) => requestAnimationFrame(resolve))
      await expect.element(page.getByTestId('trigger')).toHaveAttribute('aria-expanded', 'true')
    })

    it('releasing a trigger press outside cancels the open when the input is in the popup', async () => {
      const onOpenChange = vi.fn()
      await render({
        components,
        setup: () => ({ fruits, onOpenChange }),
        template: `
          <ComboboxRoot :items="fruits" @open-change="onOpenChange">
            <ComboboxTrigger data-testid="trigger">Pick</ComboboxTrigger>
            <ComboboxPortal><ComboboxPositioner><ComboboxPopup data-testid="popup">
              <ComboboxInput aria-label="Fruit" />
              <ComboboxList v-slot="{ item }"><ComboboxItem :value="item">{{ item }}</ComboboxItem></ComboboxList>
            </ComboboxPopup></ComboboxPositioner></ComboboxPortal>
          </ComboboxRoot>
          <div data-testid="outside" style="margin-top: 400px; height: 40px">outside</div>`,
      })
      const trigger = page.getByTestId('trigger')
      await userEvent.dragAndDrop(trigger, page.getByTestId('outside'))
      await expect.element(trigger).toHaveAttribute('aria-expanded', 'false')
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'cancel-open' }),
      )
      await userEvent.click(trigger)
      await expect.element(page.getByTestId('popup')).toBeVisible()
      await expect.element(trigger).toHaveAttribute('aria-expanded', 'true')
    })
  })

  describe('Home and End', () => {
    it('move the caret to the edges and do not reach ancestors', async () => {
      const onParentKeydown = vi.fn()
      await renderCombobox({
        before: '<div @keydown="onParentKeydown">',
        after: '</div>',
        setup: { onParentKeydown },
      })
      await userEvent.type(input(), 'an')
      await userEvent.keyboard('{Home}')
      expect(inputEl().selectionStart).toBe(0)
      expect(inputEl().selectionEnd).toBe(0)
      await userEvent.keyboard('{End}')
      expect(inputEl().selectionStart).toBe(2)
      const keys = onParentKeydown.mock.calls.map(([event]) => (event as KeyboardEvent).key)
      expect(keys).not.toContain('Home')
      expect(keys).not.toContain('End')
    })
  })

  describe('controlled close from outside', () => {
    it('resets the query, highlight and input value', async () => {
      const open = ref(true)
      await render({
        components,
        setup: () => ({ fruits, open }),
        template: `
          <ComboboxRoot :items="fruits" inline :open="open">
            <ComboboxInput aria-label="Fruit" />
            <ComboboxList v-slot="{ item }"><ComboboxItem :value="item">{{ item }}</ComboboxItem></ComboboxList>
          </ComboboxRoot>`,
      })
      await userEvent.type(input(), 'ban')
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(option('Banana')).toHaveAttribute('data-highlighted', '')
      expect(page.getByRole('option').elements()).toHaveLength(1)
      open.value = false
      await expect.element(input()).toHaveValue('')
      await expect.poll(highlightedText).toBeUndefined()
      open.value = true
      await expect.poll(() => page.getByRole('option').elements().length).toBe(4)
    })
  })
})
