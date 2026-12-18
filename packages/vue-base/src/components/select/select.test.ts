import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { ref } from 'vue'
import * as Select from '.'
import * as Dialog from '../dialog'
import * as Field from '../field'
import * as Fieldset from '../fieldset'
import { Form } from '../form'

const components = {
  SelectRoot: Select.Root,
  SelectLabel: Select.Label,
  SelectTrigger: Select.Trigger,
  SelectValue: Select.Value,
  SelectIcon: Select.Icon,
  SelectPortal: Select.Portal,
  SelectBackdrop: Select.Backdrop,
  SelectPositioner: Select.Positioner,
  SelectPopup: Select.Popup,
  SelectList: Select.List,
  SelectItem: Select.Item,
  SelectItemText: Select.ItemText,
  SelectItemIndicator: Select.ItemIndicator,
  SelectGroup: Select.Group,
  SelectGroupLabel: Select.GroupLabel,
  SelectScrollUpArrow: Select.ScrollUpArrow,
  SelectScrollDownArrow: Select.ScrollDownArrow,
  SelectArrow: Select.Arrow,
  SelectSeparator: Select.Separator,
  SelectFilterProvider: Select.FilterProvider,
  SelectInput: Select.Input,
  SelectClear: Select.Clear,
  SelectEmpty: Select.Empty,
}

const style = document.createElement('style')
style.textContent = `
  .popup { background: white; min-width: var(--anchor-width); }
  .item { height: 24px; line-height: 24px; padding: 0 8px; }
  .short-list { max-height: 72px; overflow-y: auto; }
  .animated { transition: opacity 60ms; }
  .animated[data-starting-style], .animated[data-ending-style] { opacity: 0; }
  .dialog { position: fixed; top: 80px; left: 80px; width: 320px; background: #eee; }
`
beforeAll(() => {
  document.head.appendChild(style)
})
afterAll(() => style.remove())

const spacer = '<div style="height: 40px"></div>'
const fruits = ['Apple', 'Banana', 'Blueberry', 'Cherry']
const items = fruits.map((label) => ({ label, value: label.toLowerCase() }))

function itemsTemplate(extra = '') {
  return fruits
    .map(
      (label) => `
        <SelectItem class="item" value="${label.toLowerCase()}" ${
          extra.includes(label) ? 'disabled' : ''
        }>
          <SelectItemIndicator data-testid="indicator-${label.toLowerCase()}">✓</SelectItemIndicator>
          <SelectItemText>${label}</SelectItemText>
        </SelectItem>`,
    )
    .join('')
}

function basic({
  root = '',
  positioner = '',
  popup = '',
  disabledItems = '',
  before = '',
}: {
  root?: string
  positioner?: string
  popup?: string
  disabledItems?: string
  before?: string
} = {}) {
  return `
    ${before}
    <button data-testid="outside">outside</button>
    <SelectRoot :items="items" ${root}>
      <SelectTrigger aria-label="Fruit" data-testid="trigger">
        <SelectValue data-testid="value" placeholder="Pick a fruit" />
        <SelectIcon data-testid="icon">▾</SelectIcon>
      </SelectTrigger>
      <SelectPortal>
        <SelectPositioner data-testid="positioner" ${positioner}>
          <SelectPopup class="popup" data-testid="popup" ${popup}>
            <SelectList data-testid="list">${itemsTemplate(disabledItems)}</SelectList>
          </SelectPopup>
        </SelectPositioner>
      </SelectPortal>
    </SelectRoot>`
}

async function renderSelect(template: string, setup: () => Record<string, unknown> = () => ({})) {
  return render({
    components: { ...components },
    setup: () => ({ items, ...setup() }),
    template,
  })
}

const trigger = () => page.getByTestId('trigger')
const option = (name: string) => page.getByRole('option', { name })
const listbox = () => page.getByRole('listbox')

describe('Select', () => {
  it('stays open when focus moves into a toast viewport', async () => {
    await renderSelect(
      basic({
        root: 'default-open',
        before:
          '<div data-base-ui-toast-viewport><button data-testid="toast-action">Undo</button></div>',
      }),
    )
    await expect.element(page.getByTestId('popup')).toBeVisible()
    ;(page.getByTestId('popup').element() as HTMLElement).focus()
    ;(page.getByTestId('toast-action').element() as HTMLElement).focus()
    await new Promise((resolve) => setTimeout(resolve, 30))
    await expect.element(page.getByTestId('popup')).toBeVisible()
  })

  describe('rendering and ARIA', () => {
    it('renders a combobox trigger with a placeholder', async () => {
      await renderSelect(basic())
      const combobox = page.getByRole('combobox', { name: 'Fruit' })
      await expect.element(combobox).toHaveAttribute('aria-haspopup', 'listbox')
      await expect.element(combobox).toHaveAttribute('aria-expanded', 'false')
      await expect.element(combobox).toHaveAttribute('data-placeholder', '')
      await expect.element(page.getByTestId('value')).toHaveTextContent('Pick a fruit')
      await expect.element(page.getByTestId('value')).toHaveAttribute('data-placeholder', '')
      await expect.element(page.getByTestId('icon')).toHaveAttribute('aria-hidden', 'true')
      expect(page.getByTestId('popup').query()).toBeNull()
    })

    it('opens on click and links the trigger to the listbox', async () => {
      await renderSelect(basic())
      await userEvent.click(trigger())
      await expect.element(listbox()).toBeVisible()
      await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true')
      await expect.element(trigger()).toHaveAttribute('data-popup-open', '')
      await expect.element(page.getByTestId('icon')).toHaveAttribute('data-popup-open', '')
      const listId = listbox().element().id
      expect(listId).toBeTruthy()
      expect(trigger().element().getAttribute('aria-controls')).toBe(listId)
      await expect.element(page.getByTestId('popup')).toHaveAttribute('role', 'presentation')
      await expect.element(option('Apple')).toHaveAttribute('aria-selected', 'false')
      await expect.element(page.getByTestId('popup')).toHaveFocus()
    })

    it('uses the popup as listbox when there is no List', async () => {
      await renderSelect(`
        <SelectRoot default-open>
          <SelectTrigger aria-label="Fruit" />
          <SelectPortal>
            <SelectPositioner>
              <SelectPopup data-testid="popup"><SelectItem value="a">A</SelectItem></SelectPopup>
            </SelectPositioner>
          </SelectPortal>
        </SelectRoot>`)
      await expect.element(page.getByTestId('popup')).toHaveAttribute('role', 'listbox')
    })

    it('renders groups, group labels and separators', async () => {
      await renderSelect(`
        <SelectRoot default-open>
          <SelectTrigger aria-label="Food" />
          <SelectPortal>
            <SelectPositioner>
              <SelectPopup>
                <SelectGroup data-testid="group">
                  <SelectGroupLabel>Fruits</SelectGroupLabel>
                  <SelectItem value="apple">Apple</SelectItem>
                </SelectGroup>
                <SelectSeparator data-testid="sep" />
              </SelectPopup>
            </SelectPositioner>
          </SelectPortal>
        </SelectRoot>`)
      await expect.element(page.getByRole('group', { name: 'Fruits' })).toBeInTheDocument()
      await expect.element(page.getByTestId('sep')).toHaveAttribute('role', 'separator')
    })

    it('throws when a part is used outside Root', async () => {
      vi.spyOn(console, 'warn').mockImplementation(() => {})
      await expect(render(Select.Trigger)).rejects.toThrow('<Select.Trigger>')
    })
  })

  describe('selection', () => {
    it('selects by click, closes and returns focus to the trigger (uncontrolled)', async () => {
      const onValueChange = vi.fn()
      const onOpenChange = vi.fn()
      await renderSelect(
        basic({ root: '@value-change="onValueChange" @open-change="onOpenChange"' }),
        () => ({ onValueChange, onOpenChange }),
      )
      await userEvent.click(trigger())
      await userEvent.click(option('Banana'))
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      await expect.element(page.getByTestId('value')).toHaveTextContent('Banana')
      await expect.element(trigger()).not.toHaveAttribute('data-placeholder')
      await expect.element(trigger()).toHaveFocus()
      expect(onValueChange).toHaveBeenCalledWith(
        'banana',
        expect.objectContaining({ reason: 'item-press' }),
      )
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'item-press' }),
      )

      await userEvent.click(trigger())
      await expect.element(option('Banana')).toHaveAttribute('aria-selected', 'true')
      await expect.element(option('Banana')).toHaveAttribute('data-selected', '')
      await expect.element(option('Banana')).toHaveAttribute('data-highlighted', '')
      await expect.element(option('Banana')).toHaveFocus()
      await expect.element(page.getByTestId('indicator-banana')).toBeVisible()
      expect(page.getByTestId('indicator-apple').query()).toBeNull()
    })

    it('keeps focus on the trigger when the pointer leaves the closing popup', async () => {
      await renderSelect(`
        <SelectRoot>
          <SelectTrigger data-testid="trigger"><SelectValue placeholder="Pick" /></SelectTrigger>
          <SelectPortal><SelectPositioner><SelectPopup data-testid="popup"><SelectList>
            <SelectItem value="apple"><SelectItemText>Apple</SelectItemText></SelectItem>
            <SelectItem value="banana"><SelectItemText>Banana</SelectItemText></SelectItem>
          </SelectList></SelectPopup></SelectPositioner></SelectPortal>
        </SelectRoot>`)
      await userEvent.click(trigger())
      await userEvent.click(option('Banana'))
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      await new Promise((resolve) => setTimeout(resolve, 100))
      await expect.element(trigger()).toHaveFocus()
    })

    it('supports defaultValue and v-model', async () => {
      const value = ref<string | null>('cherry')
      await renderSelect(basic({ root: 'v-model="value"' }), () => ({ value }))
      await expect.element(page.getByTestId('value')).toHaveTextContent('Cherry')
      value.value = 'apple'
      await expect.element(page.getByTestId('value')).toHaveTextContent('Apple')
      await userEvent.click(trigger())
      await userEvent.click(option('Blueberry'))
      expect(value.value).toBe('blueberry')
      value.value = null
      await expect.element(page.getByTestId('value')).toHaveTextContent('Pick a fruit')
    })

    it('valueChange can cancel the change', async () => {
      await renderSelect(
        basic({ root: 'default-value="apple" @value-change="(v, d) => d.cancel()"' }),
      )
      await userEvent.click(trigger())
      await userEvent.click(option('Cherry'))
      await expect.element(page.getByTestId('value')).toHaveTextContent('Apple')
    })

    it('controlled open state', async () => {
      const open = ref(false)
      await renderSelect(basic({ root: 'v-model:open="open"' }), () => ({ open }))
      open.value = true
      await expect.element(listbox()).toBeVisible()
      await userEvent.click(option('Apple'))
      expect(open.value).toBe(false)
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
    })

    it('multiple: toggles items, keeps the popup open and joins labels', async () => {
      const value = ref<string[]>([])
      await renderSelect(basic({ root: 'multiple v-model="value"' }), () => ({ value }))
      await userEvent.click(trigger())
      await expect.element(listbox()).toHaveAttribute('aria-multiselectable', 'true')
      await userEvent.click(option('Apple'))
      await userEvent.click(option('Cherry'))
      expect(value.value).toEqual(['apple', 'cherry'])
      await expect.element(listbox()).toBeVisible()
      await expect.element(page.getByTestId('value')).toHaveTextContent('Apple, Cherry')
      await userEvent.click(option('Apple'))
      expect(value.value).toEqual(['cherry'])
    })

    it('uses itemToStringLabel, isItemEqualToValue and object values', async () => {
      const options = [
        { id: 1, name: 'One' },
        { id: 2, name: 'Two' },
      ]
      const value = ref({ id: 2, name: 'Two' })
      await renderSelect(
        `
        <SelectRoot
          v-model="value"
          name="num"
          :item-to-string-label="(v) => v?.name ?? ''"
          :item-to-string-value="(v) => String(v?.id ?? '')"
          :is-item-equal-to-value="(a, b) => a?.id === b?.id"
        >
          <SelectTrigger aria-label="Number"><SelectValue data-testid="value" /></SelectTrigger>
          <SelectPortal>
            <SelectPositioner>
              <SelectPopup>
                <SelectItem v-for="o in options" :key="o.id" :value="o">{{ o.name }}</SelectItem>
              </SelectPopup>
            </SelectPositioner>
          </SelectPortal>
        </SelectRoot>`,
        () => ({ value, options }),
      )
      await expect.element(page.getByTestId('value')).toHaveTextContent('Two')
      expect(document.querySelector<HTMLInputElement>('input[name="num"]')!.value).toBe('2')
      await userEvent.click(page.getByRole('combobox'))
      await expect.element(option('Two')).toHaveAttribute('aria-selected', 'true')
      await userEvent.click(option('One'))
      expect(value.value).toEqual({ id: 1, name: 'One' })
    })

    it('shows the label of a rendered item without the items prop', async () => {
      await renderSelect(`
        <SelectRoot default-value="b">
          <SelectTrigger aria-label="Letter"><SelectValue data-testid="value" /></SelectTrigger>
          <SelectPortal>
            <SelectPositioner>
              <SelectPopup>
                <SelectItem value="a">Alpha</SelectItem>
                <SelectItem value="b">Beta</SelectItem>
              </SelectPopup>
            </SelectPositioner>
          </SelectPortal>
        </SelectRoot>`)
      await expect.element(page.getByTestId('value')).toHaveTextContent('b')
      await userEvent.click(page.getByRole('combobox'))
      await expect.element(page.getByTestId('value')).toHaveTextContent('Beta')
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByRole('listbox')).not.toBeInTheDocument()
      await expect.element(page.getByTestId('value')).toHaveTextContent('Beta')
    })

    it('exposes the value through the Value slot', async () => {
      await renderSelect(`
        <SelectRoot default-value="x">
          <SelectTrigger aria-label="Letter">
            <SelectValue v-slot="{ value }"><b data-testid="slot">value: {{ value }}</b></SelectValue>
          </SelectTrigger>
        </SelectRoot>`)
      await expect.element(page.getByTestId('slot')).toHaveTextContent('value: x')
    })
  })

  describe('keyboard', () => {
    it('ArrowDown opens and highlights the first item, arrows navigate, Enter selects', async () => {
      await renderSelect(basic({ disabledItems: 'Blueberry' }))
      trigger().element().focus()
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(option('Apple')).toHaveFocus()
      await expect.element(option('Apple')).toHaveAttribute('data-highlighted', '')
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(option('Banana')).toHaveFocus()
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(option('Cherry')).toHaveFocus()
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(option('Cherry')).toHaveFocus()
      await userEvent.keyboard('{Home}')
      await expect.element(option('Apple')).toHaveFocus()
      await userEvent.keyboard('{End}')
      await expect.element(option('Cherry')).toHaveFocus()
      await userEvent.keyboard('{ArrowUp}')
      await expect.element(option('Banana')).toHaveFocus()
      await userEvent.keyboard('{Enter}')
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      await expect.element(page.getByTestId('value')).toHaveTextContent('Banana')
      await expect.element(trigger()).toHaveFocus()
    })

    it('Enter opens and focuses the selected item; Space selects; Escape closes', async () => {
      await renderSelect(basic({ root: 'default-value="cherry"' }))
      trigger().element().focus()
      await userEvent.keyboard('{Enter}')
      await expect.element(option('Cherry')).toHaveFocus()
      await userEvent.keyboard('{ArrowUp}')
      await userEvent.keyboard(' ')
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      await expect.element(page.getByTestId('value')).toHaveTextContent('Blueberry')
      await expect.element(trigger()).toHaveFocus()
      await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false')

      await userEvent.keyboard(' ')
      await expect.element(option('Blueberry')).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      await expect.element(trigger()).toHaveFocus()
      await expect.element(page.getByTestId('value')).toHaveTextContent('Blueberry')
    })

    it('Space selects even right after page load, before any typeahead', async () => {
      await renderSelect(basic())
      trigger().element().focus()
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(option('Apple')).toHaveFocus()
      const now = vi.spyOn(performance, 'now').mockReturnValue(100)
      try {
        await userEvent.keyboard(' ')
        await expect.element(page.getByTestId('value')).toHaveTextContent('Apple')
      } finally {
        now.mockRestore()
      }
    })

    it('typeahead in the open list highlights matching items', async () => {
      await renderSelect(basic())
      trigger().element().focus()
      await userEvent.keyboard('{ArrowDown}')
      await userEvent.keyboard('b')
      await expect.element(option('Banana')).toHaveFocus()
      await userEvent.keyboard('b')
      await expect.element(option('Blueberry')).toHaveFocus()
      await new Promise((r) => setTimeout(r, 800))
      await userEvent.keyboard('ch')
      await expect.element(option('Cherry')).toHaveFocus()
    })

    it('typeahead on the closed trigger selects without opening', async () => {
      const onValueChange = vi.fn()
      await renderSelect(basic({ root: '@value-change="onValueChange"' }), () => ({
        onValueChange,
      }))
      trigger().element().focus()
      await userEvent.keyboard('c')
      await expect.element(page.getByTestId('value')).toHaveTextContent('Cherry')
      expect(page.getByTestId('popup').query()).toBeNull()
      expect(onValueChange).toHaveBeenCalledWith(
        'cherry',
        expect.objectContaining({ reason: 'none' }),
      )
      await new Promise((r) => setTimeout(r, 800))
      await userEvent.keyboard('b')
      await expect.element(page.getByTestId('value')).toHaveTextContent('Banana')
      await userEvent.keyboard('b')
      await expect.element(page.getByTestId('value')).toHaveTextContent('Blueberry')
    })

    it('Tab closes the popup', async () => {
      await renderSelect(basic())
      await userEvent.click(trigger())
      await expect.element(listbox()).toBeVisible()
      await userEvent.keyboard('{Tab}')
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
    })
  })

  describe('pointer', () => {
    it('a modal select blocks outside pointer interaction; modal=false does not', async () => {
      const onUnder = vi.fn()
      const before =
        '<button data-testid="under" style="position: fixed; bottom: 0; right: 0" @click="onUnder">under</button>'
      const screen = await renderSelect(basic({ before }), () => ({ onUnder }))
      await userEvent.click(trigger())
      await expect.element(listbox()).toBeVisible()
      await userEvent.click(page.getByTestId('under'))
      await expect.element(listbox()).not.toBeInTheDocument()
      expect(onUnder).not.toHaveBeenCalled()
      screen.unmount()

      await renderSelect(basic({ before, root: ':modal="false"' }), () => ({ onUnder }))
      await userEvent.click(trigger())
      await expect.element(listbox()).toBeVisible()
      await userEvent.click(page.getByTestId('under'))
      await expect.element(listbox()).not.toBeInTheDocument()
      expect(onUnder).toHaveBeenCalledTimes(1)
    })

    it('highlights items on hover', async () => {
      await renderSelect(basic())
      await userEvent.click(trigger())
      await userEvent.hover(option('Cherry'))
      await expect.element(option('Cherry')).toHaveAttribute('data-highlighted', '')
      await expect.element(option('Cherry')).toHaveFocus()
      await userEvent.hover(option('Apple'))
      await expect.element(option('Apple')).toHaveAttribute('data-highlighted', '')
      await expect.element(option('Cherry')).not.toHaveAttribute('data-highlighted')
    })

    it('modal: an outside press closes the select without reaching the page', async () => {
      const onOutside = vi.fn()
      const onOpenChange = vi.fn()
      await renderSelect(basic({ root: '@open-change="onOpenChange"' }), () => ({
        onOpenChange,
      }))
      page.getByTestId('outside').element().addEventListener('click', onOutside)
      await userEvent.click(trigger())
      await expect.element(listbox()).toBeVisible()
      expect(document.documentElement.style.overflow).toBe('hidden')
      await userEvent.click(page.getByTestId('outside'), { force: true })
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      expect(onOutside).not.toHaveBeenCalled()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'outside-press' }),
      )
    })

    it('non-modal: an outside press closes the select and reaches the page', async () => {
      const onOutside = vi.fn()
      await renderSelect(basic({ root: ':modal="false"' }), () => ({}))
      page.getByTestId('outside').element().addEventListener('click', onOutside)
      await userEvent.click(trigger())
      await expect.element(listbox()).toBeVisible()
      await userEvent.click(page.getByTestId('outside'))
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      expect(onOutside).toHaveBeenCalled()
    })
  })

  describe('disabled and readOnly', () => {
    it('disabled root cannot be opened', async () => {
      await renderSelect(basic({ root: 'disabled' }))
      await expect.element(trigger()).toBeDisabled()
      await expect.element(trigger()).toHaveAttribute('data-disabled', '')
      await userEvent.click(trigger(), { force: true })
      expect(page.getByTestId('popup').query()).toBeNull()
    })

    it('disabled items cannot be selected', async () => {
      await renderSelect(basic({ disabledItems: 'Banana' }))
      await userEvent.click(trigger())
      await expect.element(option('Banana')).toHaveAttribute('aria-disabled', 'true')
      await expect.element(option('Banana')).toHaveAttribute('data-disabled', '')
      await userEvent.click(option('Banana'), { force: true })
      await expect.element(listbox()).toBeVisible()
      await expect.element(page.getByTestId('value')).toHaveTextContent('Pick a fruit')
    })

    it('readOnly opens and browses but does not change the value', async () => {
      const onValueChange = vi.fn()
      await renderSelect(
        basic({ root: 'read-only default-value="apple" @value-change="onValueChange"' }),
        () => ({ onValueChange }),
      )
      await expect.element(trigger()).toHaveAttribute('data-readonly', '')
      await expect.element(trigger()).toHaveAttribute('aria-readonly', 'true')
      await userEvent.click(trigger())
      await expect.element(listbox()).toBeVisible()
      await expect.element(option('Apple')).toHaveAttribute('aria-selected', 'true')
      await userEvent.click(option('Banana'))
      await expect.element(listbox()).toBeVisible()
      await userEvent.keyboard('{ArrowDown}')
      await userEvent.keyboard('{Enter}')
      await expect.element(page.getByTestId('value')).toHaveTextContent('Apple')
      await userEvent.keyboard('{Escape}')
      await expect.element(listbox()).not.toBeInTheDocument()
      trigger().element().focus()
      await userEvent.keyboard('c')
      await expect.element(page.getByTestId('value')).toHaveTextContent('Apple')
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(listbox()).toBeVisible()
      expect(onValueChange).not.toHaveBeenCalled()
    })

    it('does not require the hidden input once a multiple select has a value', async () => {
      let hidden!: HTMLInputElement
      const inputRef = (el: HTMLInputElement | null) => (hidden = el!)
      const value = ref<string[]>([])
      await renderSelect(
        basic({ root: 'multiple required v-model="value" :input-ref="inputRef"' }),
        () => ({ inputRef, value }),
      )
      expect(hidden.required).toBe(true)
      value.value = ['apple']
      await expect.poll(() => hidden.required).toBe(false)
    })
  })

  describe('positioning and data attributes', () => {
    it('aligns the selected item text with the trigger value by default', async () => {
      await renderSelect(
        basic({ root: 'default-value="blueberry"', before: '<div style="height: 200px"></div>' }),
      )
      await userEvent.click(trigger())
      await expect.element(page.getByTestId('positioner')).toHaveAttribute('data-side', 'none')
      await expect.element(page.getByTestId('popup')).toHaveAttribute('data-side', 'none')
      const valueRect = page.getByTestId('value').element().getBoundingClientRect()
      await expect
        .poll(() => {
          const text = option('Blueberry').element().querySelector('div')!
          const rect = text.getBoundingClientRect()
          return Math.abs(rect.top + rect.height / 2 - (valueRect.top + valueRect.height / 2))
        })
        .toBeLessThan(2)
    })

    it('scrolls the list to keep the selected item aligned near the viewport edge', async () => {
      const many = Array.from({ length: 30 }, (_, i) => `Item ${i + 1}`)
      await renderSelect(
        `
        ${spacer}
        <SelectRoot default-value="Item 25">
          <SelectTrigger aria-label="Many" data-testid="trigger">
            <SelectValue data-testid="value" />
          </SelectTrigger>
          <SelectPortal>
            <SelectPositioner data-testid="positioner">
              <SelectPopup>
                <SelectScrollUpArrow
                  data-testid="up"
                  style="position: absolute; top: 0; left: 0; right: 0; height: 10px"
                />
                <SelectList data-testid="list">
                  <SelectItem v-for="label in many" :key="label" class="item" :value="label">
                    <SelectItemText>{{ label }}</SelectItemText>
                  </SelectItem>
                </SelectList>
              </SelectPopup>
            </SelectPositioner>
          </SelectPortal>
        </SelectRoot>`,
        () => ({ many }),
      )
      await userEvent.click(trigger())
      await expect.element(option('Item 25')).toHaveFocus()
      const list = page.getByTestId('list').element()
      await expect.poll(() => list.scrollTop).toBeGreaterThan(0)
      expect(page.getByTestId('positioner').element().getBoundingClientRect().top).toBeCloseTo(5, 0)
      const valueRect = page.getByTestId('value').element().getBoundingClientRect()
      const itemRect = option('Item 25').element().getBoundingClientRect()
      expect(
        Math.abs(itemRect.top + itemRect.height / 2 - (valueRect.top + valueRect.height / 2)),
      ).toBeLessThan(2)
      await expect.element(page.getByTestId('up')).toHaveAttribute('data-visible', '')
    })

    it('uses anchored positioning when alignItemWithTrigger is false', async () => {
      await renderSelect(
        basic({
          positioner: ':align-item-with-trigger="false" side="top"',
          before: '<div style="height: 200px"></div>',
        }),
      )
      await userEvent.click(trigger())
      const positioner = page.getByTestId('positioner')
      await expect.element(positioner).toHaveAttribute('data-side', 'top')
      await expect.element(positioner).toHaveAttribute('data-align', 'center')
      await expect.element(positioner).toHaveAttribute('data-open', '')
      await expect.element(page.getByTestId('popup')).toHaveAttribute('data-side', 'top')
      expect(positioner.element().style.getPropertyValue('--anchor-width')).toMatch(/px$/)
      const popupRect = page.getByTestId('popup').element().getBoundingClientRect()
      const triggerRect = trigger().element().getBoundingClientRect()
      expect(popupRect.bottom).toBeLessThanOrEqual(triggerRect.top + 1)
    })

    it('sets starting/ending style attributes and emits openChangeComplete', async () => {
      const onComplete = vi.fn()
      await renderSelect(
        basic({ root: '@open-change-complete="onComplete"', popup: 'class="animated"' }),
        () => ({ onComplete }),
      )
      await userEvent.click(trigger())
      await expect.poll(() => onComplete.mock.calls).toEqual([[true]])
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('popup')).toHaveAttribute('data-ending-style', '')
      await expect.element(page.getByTestId('popup')).toHaveAttribute('data-closed', '')
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      expect(onComplete).toHaveBeenLastCalledWith(false)
    })

    it('keepMounted keeps the popup hidden while closed', async () => {
      await renderSelect(`
        <SelectRoot>
          <SelectTrigger aria-label="Fruit" data-testid="trigger"><SelectValue data-testid="value" /></SelectTrigger>
          <SelectPortal keep-mounted>
            <SelectPositioner data-testid="positioner">
              <SelectPopup data-testid="popup">${itemsTemplate()}</SelectPopup>
            </SelectPositioner>
          </SelectPortal>
        </SelectRoot>`)
      await expect.element(page.getByTestId('popup')).toHaveAttribute('hidden')
      await expect.element(page.getByTestId('positioner')).toHaveAttribute('data-closed', '')
      trigger().element().focus()
      await userEvent.keyboard('b')
      await expect.element(page.getByTestId('value')).toHaveTextContent('Banana')
    })

    it('shows scroll arrows while the list can scroll', async () => {
      const many = Array.from({ length: 12 }, (_, i) => `Item ${i + 1}`)
      await renderSelect(
        `
        <SelectRoot>
          <SelectTrigger aria-label="Many" data-testid="trigger" />
          <SelectPortal>
            <SelectPositioner :align-item-with-trigger="false">
              <SelectPopup style="position: relative">
                <SelectScrollUpArrow data-testid="up" style="height: 10px" />
                <SelectList class="short-list" data-testid="list">
                  <SelectItem v-for="label in many" :key="label" class="item" :value="label">{{ label }}</SelectItem>
                </SelectList>
                <SelectScrollDownArrow data-testid="down" style="height: 10px" />
              </SelectPopup>
            </SelectPositioner>
          </SelectPortal>
        </SelectRoot>`,
        () => ({ many }),
      )
      await userEvent.click(trigger())
      await expect.element(page.getByTestId('down')).toHaveAttribute('data-visible', '')
      await expect.element(page.getByTestId('down')).toHaveAttribute('data-direction', 'down')
      expect(page.getByTestId('up').query()).toBeNull()
      const list = page.getByTestId('list').element()
      list.scrollTop = list.scrollHeight
      await expect.element(page.getByTestId('up')).toHaveAttribute('data-visible', '')
      await expect.element(page.getByTestId('down')).not.toBeInTheDocument()
      await userEvent.hover(page.getByTestId('up'))
      await expect.poll(() => list.scrollTop).toBe(0)
    })

    it('renders an arrow and a backdrop', async () => {
      await renderSelect(`
        <SelectRoot default-open>
          <SelectTrigger aria-label="Fruit" />
          <SelectPortal>
            <SelectBackdrop data-testid="backdrop" />
            <SelectPositioner :align-item-with-trigger="false">
              <SelectPopup>
                <SelectArrow data-testid="arrow" />
                <SelectItem value="a">A</SelectItem>
              </SelectPopup>
            </SelectPositioner>
          </SelectPortal>
        </SelectRoot>`)
      await expect.element(page.getByTestId('backdrop')).toHaveAttribute('data-open', '')
      await expect.element(page.getByTestId('backdrop')).toHaveAttribute('role', 'presentation')
      await expect.element(page.getByTestId('arrow')).toHaveAttribute('data-side', 'bottom')
      await expect.element(page.getByTestId('arrow')).toHaveAttribute('aria-hidden', 'true')
    })
  })

  describe('forms', () => {
    it('submits the value through a hidden input', async () => {
      const onSubmit = vi.fn((event: Event) => {
        event.preventDefault()
        return Object.fromEntries(new FormData(event.target as HTMLFormElement))
      })
      await renderSelect(
        `<form @submit="onSubmit">${basic({ root: 'name="fruit" default-value="cherry"' })}<button type="submit">Go</button></form>`,
        () => ({ onSubmit }),
      )
      await userEvent.click(page.getByRole('button', { name: 'Go' }))
      expect(onSubmit.mock.results[0].value).toEqual({ fruit: 'cherry' })
    })

    it('submits multiple values', async () => {
      const onSubmit = vi.fn((event: Event) => {
        event.preventDefault()
        return new FormData(event.target as HTMLFormElement).getAll('fruit')
      })
      await renderSelect(
        `<form @submit="onSubmit">${basic({
          root: `name="fruit" multiple :default-value="['apple', 'cherry']"`,
        })}<button type="submit">Go</button></form>`,
        () => ({ onSubmit }),
      )
      await userEvent.click(page.getByRole('button', { name: 'Go' }))
      expect(onSubmit.mock.results[0].value).toEqual(['apple', 'cherry'])
    })

    it('integrates with Form and Field', async () => {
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
        setup: () => ({ items, onFormSubmit }),
        template: `
          <Form @form-submit="onFormSubmit">
            <FieldRoot name="fruit" data-testid="field">
              <FieldLabel :native-label="false" as="div">Favourite fruit</FieldLabel>
              ${basic().replace('aria-label="Fruit"', '').replace('<SelectRoot :items="items"', '<SelectRoot :items="items" required')}
              <FieldDescription data-testid="description">Choose one</FieldDescription>
              <FieldError data-testid="error">Required</FieldError>
            </FieldRoot>
            <button type="submit">Submit</button>
          </Form>`,
      })
      const combobox = page.getByRole('combobox', { name: 'Favourite fruit' })
      await expect.element(combobox).toBeInTheDocument()
      const describedBy = combobox.element().getAttribute('aria-describedby')!
      expect(describedBy).toContain(page.getByTestId('description').element().id)

      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      await expect.element(page.getByTestId('error')).toBeInTheDocument()
      await expect.element(combobox).toHaveFocus()
      await expect.element(combobox).toHaveAttribute('aria-invalid', 'true')
      await expect.element(combobox).toHaveAttribute('data-invalid', '')
      await expect.element(combobox).toHaveAttribute('data-focused', '')
      expect(onFormSubmit).not.toHaveBeenCalled()

      await userEvent.click(combobox)
      await userEvent.click(option('Apple'))
      await expect.element(page.getByTestId('error')).not.toBeInTheDocument()
      await expect.element(combobox).toHaveAttribute('data-dirty', '')
      await expect.element(combobox).toHaveAttribute('data-filled', '')
      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      expect(onFormSubmit).toHaveBeenCalledWith({ fruit: 'apple' }, expect.anything())
      await expect.element(page.getByTestId('field')).toHaveAttribute('data-touched', '')
    })

    it('is disabled by Field.Root and Fieldset.Root', async () => {
      const fieldDisabled = ref(true)
      const fieldsetDisabled = ref(false)
      await render({
        components: { ...components, FieldRoot: Field.Root, FieldsetRoot: Fieldset.Root },
        setup: () => ({ items, fieldDisabled, fieldsetDisabled }),
        template: `
          <FieldsetRoot :disabled="fieldsetDisabled">
            <FieldRoot :disabled="fieldDisabled">${basic()}</FieldRoot>
          </FieldsetRoot>`,
      })
      await expect.element(trigger()).toBeDisabled()
      await expect.element(trigger()).toHaveAttribute('data-disabled', '')
      fieldDisabled.value = false
      await expect.element(trigger()).not.toBeDisabled()
      fieldsetDisabled.value = true
      await expect.element(trigger()).toBeDisabled()
    })
  })

  describe('inside a Dialog', () => {
    it('selects from a portaled popup without closing the dialog; Escape closes layers in order', async () => {
      const dialogOpen = ref(true)
      await render({
        components: {
          ...components,
          DialogRoot: Dialog.Root,
          DialogPortal: Dialog.Portal,
          DialogPopup: Dialog.Popup,
          DialogTitle: Dialog.Title,
        },
        setup: () => ({ items, dialogOpen }),
        template: `
          <DialogRoot v-model:open="dialogOpen">
            <DialogPortal>
              <DialogPopup class="dialog" data-testid="dialog">
                <DialogTitle>Settings</DialogTitle>
                ${basic()}
              </DialogPopup>
            </DialogPortal>
          </DialogRoot>`,
      })
      await expect.element(page.getByTestId('dialog')).toBeVisible()
      await userEvent.click(trigger())
      await expect.element(listbox()).toBeVisible()
      await userEvent.click(option('Cherry'))
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      await expect.element(page.getByTestId('value')).toHaveTextContent('Cherry')
      await expect.element(page.getByTestId('dialog')).toBeVisible()
      expect(dialogOpen.value).toBe(true)
      await expect.element(trigger()).toHaveFocus()

      await userEvent.click(trigger())
      await expect.element(listbox()).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      expect(dialogOpen.value).toBe(true)
      await expect.element(trigger()).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('dialog')).not.toBeInTheDocument()
      expect(dialogOpen.value).toBe(false)
    })

    it('an outside press closes only the select', async () => {
      const dialogOpen = ref(true)
      await render({
        components: {
          ...components,
          DialogRoot: Dialog.Root,
          DialogPortal: Dialog.Portal,
          DialogPopup: Dialog.Popup,
        },
        setup: () => ({ items, dialogOpen }),
        template: `
          <DialogRoot v-model:open="dialogOpen">
            <DialogPortal>
              <DialogPopup class="dialog" data-testid="dialog">${basic({ root: ':modal="false"' })}</DialogPopup>
            </DialogPortal>
          </DialogRoot>`,
      })
      await userEvent.click(trigger())
      await expect.element(listbox()).toBeVisible()
      await userEvent.click(page.getByTestId('dialog'), { position: { x: 300, y: 5 } })
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      expect(dialogOpen.value).toBe(true)
    })
  })

  describe('Label', () => {
    it('labels the trigger and list and focuses the trigger on click', async () => {
      await render({
        components,
        template: `
          <SelectRoot :items="items">
            <SelectLabel data-testid="label">Fruit</SelectLabel>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectPortal><SelectPositioner><SelectPopup><SelectList data-testid="list">
              ${itemsTemplate()}
            </SelectList></SelectPopup></SelectPositioner></SelectPortal>
          </SelectRoot>`,
        setup: () => ({ items }),
      })
      const trigger = page.getByRole('combobox', { name: 'Fruit' })
      await expect.element(trigger).toBeInTheDocument()
      await userEvent.click(page.getByTestId('label'))
      await expect.poll(() => document.activeElement).toBe(trigger.element())
      await userEvent.keyboard('{ArrowDown}')
      await expect
        .element(page.getByTestId('list'))
        .toHaveAttribute('aria-labelledby', page.getByTestId('label').element().id)
    })

    it('throws outside Root', async () => {
      await expect(render(Select.Label)).rejects.toThrow(/Select.Root/)
    })
  })
})

function filterable({
  provider = '',
  root = '',
  items: itemsMarkup = itemsTemplate(),
  before = '',
}: { provider?: string; root?: string; items?: string; before?: string } = {}) {
  return `
    ${before}
    <SelectFilterProvider ${provider}>
      <SelectRoot :items="items" ${root}>
        <SelectLabel>Fruit</SelectLabel>
        <SelectTrigger data-testid="trigger"><SelectValue data-testid="value" placeholder="Pick" /></SelectTrigger>
        <SelectPortal>
          <SelectPositioner>
            <SelectPopup class="popup" data-testid="popup">
              <SelectInput aria-label="Filter fruits" data-testid="input" />
              <SelectClear data-testid="clear">Clear</SelectClear>
              <SelectEmpty data-testid="empty">No fruit</SelectEmpty>
              <SelectList data-testid="list">${itemsMarkup}</SelectList>
            </SelectPopup>
          </SelectPositioner>
        </SelectPortal>
      </SelectRoot>
    </SelectFilterProvider>`
}

const input = () => page.getByTestId('input')
const isShown = (name: string) =>
  !(page.getByText(name, { exact: true }).element().closest('[role="option"]') as HTMLElement)
    .hidden

describe('Select parity', () => {
  describe('Root form props', () => {
    it('passes form and autoComplete to the hidden input and fills inputRef', async () => {
      const inputRef = ref<HTMLInputElement | null>(null)
      const fnRef = vi.fn()
      await renderSelect(
        `<SelectRoot name="fruit" form="external" auto-complete="country" :input-ref="refs.inputRef" default-value="apple">
           <SelectTrigger data-testid="trigger" aria-label="Fruit" />
         </SelectRoot>
         <SelectRoot name="tags" multiple form="external" :input-ref="fnRef" :default-value="['a', 'b']">
           <SelectTrigger aria-label="Tags" />
         </SelectRoot>
         <form id="external" data-testid="form"></form>`,
        () => ({ refs: { inputRef }, fnRef }),
      )
      const hidden = inputRef.value!
      expect(hidden).toBeInstanceOf(HTMLInputElement)
      expect(hidden.getAttribute('form')).toBe('external')
      expect(hidden.getAttribute('autocomplete')).toBe('country')
      expect(fnRef).toHaveBeenCalledWith(expect.any(HTMLInputElement))
      const data = new FormData(page.getByTestId('form').element() as HTMLFormElement)
      expect(data.get('fruit')).toBe('apple')
      expect(data.getAll('tags')).toEqual(['a', 'b'])
    })

    it('matches browser autofill against values and labels, ignoring case', async () => {
      let hidden!: HTMLInputElement
      const inputRef = (el: HTMLInputElement | null) => (hidden = el!)
      await renderSelect(basic({ root: 'name="fruit" :input-ref="inputRef"' }), () => ({
        inputRef,
      }))
      hidden.value = 'CHERRY'
      hidden.dispatchEvent(new Event('change', { bubbles: true }))
      await expect.element(page.getByTestId('value')).toHaveTextContent('Cherry')
      hidden.value = 'banana'
      hidden.dispatchEvent(new Event('change', { bubbles: true }))
      await expect.element(page.getByTestId('value')).toHaveTextContent('Banana')
    })

    it('leaves the hidden input autocomplete unset unless autoComplete is given', async () => {
      let hidden!: HTMLInputElement
      const inputRef = (el: HTMLInputElement | null) => (hidden = el!)
      await renderSelect(basic({ root: 'name="fruit" :input-ref="inputRef"' }), () => ({
        inputRef,
      }))
      expect(hidden.hasAttribute('autocomplete')).toBe(false)
    })

    it('reads labels from grouped items', async () => {
      const grouped = [
        { value: 'fruits', items: [{ value: 'apple', label: 'Apple' }] },
        { value: 'veg', items: [{ value: 'kale', label: 'Kale' }] },
      ]
      await renderSelect(
        `<SelectRoot :items="grouped" default-value="kale">
           <SelectTrigger aria-label="Food"><SelectValue data-testid="value" /></SelectTrigger>
         </SelectRoot>`,
        () => ({ grouped }),
      )
      await expect.element(page.getByTestId('value')).toHaveTextContent('Kale')
    })
  })

  describe('actions', () => {
    it('closes through actionsRef and the template ref', async () => {
      const actionsRef = ref<Select.SelectRootActions | null>(null)
      const rootRef = ref<Select.SelectRootActions | null>(null)
      const onOpenChange = vi.fn()
      await renderSelect(
        basic({
          root: 'ref="rootRef" :actions-ref="refs.actionsRef" @open-change="onOpenChange"',
        }),
        () => ({ refs: { actionsRef }, rootRef, onOpenChange }),
      )
      await userEvent.click(trigger())
      await expect.element(listbox()).toBeVisible()
      actionsRef.value!.close()
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'imperative-action' }),
      )
      await userEvent.click(trigger())
      await expect.element(listbox()).toBeVisible()
      rootRef.value!.close()
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
    })

    it('preventUnmountOnClose keeps the popup mounted until unmount()', async () => {
      let actions!: Select.SelectRootActions
      const actionsRef = (value: Select.SelectRootActions) => (actions = value)
      const onComplete = vi.fn()
      const onOpenChange = (open: boolean, details: Select.SelectOpenChangeDetails) => {
        if (!open) details.preventUnmountOnClose()
      }
      await renderSelect(
        basic({
          root: ':actions-ref="actionsRef" @open-change="onOpenChange" @open-change-complete="onComplete"',
        }),
        () => ({ actionsRef, onOpenChange, onComplete }),
      )
      await userEvent.click(trigger())
      await expect.element(listbox()).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false')
      await new Promise((r) => setTimeout(r, 100))
      expect(page.getByTestId('popup').query()).not.toBeNull()
      expect(onComplete).not.toHaveBeenCalledWith(false)
      actions.unmount()
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      expect(onComplete).toHaveBeenLastCalledWith(false)
    })
  })

  describe('events and data attributes', () => {
    it('reports highlight changes with reason and index', async () => {
      const onItemHighlighted = vi.fn()
      await renderSelect(basic({ root: '@item-highlighted="onItemHighlighted"' }), () => ({
        onItemHighlighted,
      }))
      trigger().element().focus()
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(option('Apple')).toHaveFocus()
      expect(onItemHighlighted).toHaveBeenLastCalledWith(
        'apple',
        expect.objectContaining({ reason: 'none', index: 0 }),
      )
      await userEvent.keyboard('{ArrowDown}')
      expect(onItemHighlighted).toHaveBeenLastCalledWith(
        'banana',
        expect.objectContaining({ reason: 'keyboard', index: 1 }),
      )
      await userEvent.hover(option('Cherry'))
      await expect
        .poll(() => onItemHighlighted.mock.lastCall)
        .toEqual(['cherry', expect.objectContaining({ reason: 'pointer', index: 3 })])
    })

    it('ArrowUp on the closed trigger opens on the last item', async () => {
      await renderSelect(basic())
      trigger().element().focus()
      await userEvent.keyboard('{ArrowUp}')
      await expect.element(option('Cherry')).toHaveFocus()
    })

    it('sets data-popup-side on the trigger and data-instant stays off', async () => {
      await renderSelect(basic({ positioner: ':align-item-with-trigger="false"' }))
      await userEvent.click(trigger())
      await expect.element(trigger()).toHaveAttribute('data-popup-side', 'bottom')
      await expect.element(trigger()).toHaveAttribute('data-pressed', '')
      expect(page.getByTestId('popup').element().hasAttribute('data-instant')).toBe(false)
      await userEvent.keyboard('{Escape}')
      await expect.element(trigger()).not.toHaveAttribute('data-popup-side')
      await expect.element(trigger()).not.toHaveAttribute('data-pressed')
    })

    it('reports the floating side and align while aligned with the trigger', async () => {
      await renderSelect(basic({ before: spacer }))
      await userEvent.click(trigger())
      await expect.element(page.getByTestId('positioner')).toHaveAttribute('data-side', 'none')
      await expect.element(trigger()).toHaveAttribute('data-popup-side', 'bottom')
      await expect.element(page.getByTestId('positioner')).toHaveAttribute('data-align', 'center')
      await expect.element(page.getByTestId('popup')).toHaveAttribute('data-align', 'center')
    })

    it('keeps the popup open when the page scrolls between press and release', async () => {
      await renderSelect(basic({ positioner: ':align-item-with-trigger="false"' }))
      const el = trigger().element() as HTMLElement
      const rect = el.getBoundingClientRect()
      const point = { clientX: rect.left + 4, clientY: rect.top + 4, bubbles: true, button: 0 }
      el.dispatchEvent(new PointerEvent('pointerdown', { ...point, pointerType: 'mouse' }))
      el.dispatchEvent(new MouseEvent('mousedown', { ...point, detail: 1 }))
      await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true')
      el.style.marginTop = '200px'
      document.body.dispatchEvent(new MouseEvent('mouseup', point))
      await new Promise((resolve) => setTimeout(resolve, 20))
      await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true')
    })

    it('releasing a trigger press outside cancels the open', async () => {
      const onOpenChange = vi.fn()
      await renderSelect(
        basic({
          root: '@open-change="onOpenChange"',
          positioner: ':align-item-with-trigger="false"',
        }),
        () => ({ onOpenChange }),
      )
      await userEvent.dragAndDrop(trigger(), page.getByTestId('outside'))
      await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false')
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'cancel-open' }),
      )
    })

    it('closes an aligned popup on window resize', async () => {
      const onOpenChange = vi.fn()
      await renderSelect(basic({ root: '@open-change="onOpenChange"', before: spacer }), () => ({
        onOpenChange,
      }))
      await userEvent.click(trigger())
      await expect.element(listbox()).toBeVisible()
      window.dispatchEvent(new UIEvent('resize'))
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'window-resize' }),
      )
    })

    it('renders native button items with type="button"', async () => {
      await renderSelect(`
        <SelectRoot default-open>
          <SelectTrigger aria-label="Fruit" />
          <SelectPortal><SelectPositioner><SelectPopup>
            <SelectItem as="button" native-button value="a">A</SelectItem>
          </SelectPopup></SelectPositioner></SelectPortal>
        </SelectRoot>`)
      await expect.element(option('A')).toHaveAttribute('type', 'button')
    })

    it('scroll arrows get transition attributes', async () => {
      await renderSelect(
        basic({
          positioner: ':align-item-with-trigger="false"',
          popup: 'class="popup short"',
        }).replace(
          '<SelectList data-testid="list">',
          '<SelectScrollUpArrow data-testid="up" /><SelectList data-testid="list" class="short-list">',
        ),
      )
      trigger().element().focus()
      await userEvent.keyboard('{ArrowUp}')
      await expect.element(page.getByTestId('up')).toBeInTheDocument()
      await expect.element(page.getByTestId('up')).toHaveAttribute('data-visible', '')
      await expect.element(page.getByTestId('up')).not.toHaveAttribute('data-starting-style')
    })
  })

  describe('FilterProvider', () => {
    it('renders a dialog with a searchbox; typing filters items and shows Empty', async () => {
      const onQuery = vi.fn()
      await renderSelect(filterable({ provider: '@value-change="onQuery"' }), () => ({ onQuery }))
      const combobox = page.getByRole('combobox', { name: 'Fruit' })
      await expect.element(combobox).toHaveAttribute('aria-haspopup', 'dialog')
      await userEvent.click(combobox)
      await expect.element(page.getByRole('dialog')).toBeVisible()
      await expect
        .element(combobox)
        .toHaveAttribute('aria-controls', page.getByRole('dialog').element().id)
      await expect.element(page.getByRole('searchbox', { name: 'Filter fruits' })).toHaveFocus()
      expect(page.getByTestId('clear').query()).toBeNull()
      await userEvent.keyboard('b')
      await expect.poll(() => isShown('Apple')).toBe(false)
      expect(isShown('Banana')).toBe(true)
      expect(isShown('Blueberry')).toBe(true)
      expect(onQuery).toHaveBeenLastCalledWith(
        'b',
        expect.objectContaining({ reason: 'input-change' }),
      )
      expect(page.getByTestId('empty').query()).toBeNull()
      await userEvent.keyboard('zz')
      await expect.element(page.getByTestId('empty')).toHaveTextContent('No fruit')
      await expect.element(page.getByTestId('empty')).toHaveAttribute('role', 'status')
      await userEvent.click(page.getByTestId('clear'))
      expect(onQuery).toHaveBeenLastCalledWith(
        '',
        expect.objectContaining({ reason: 'clear-press' }),
      )
      await expect.element(input()).toHaveValue('')
      await expect.element(input()).toHaveFocus()
      await expect.poll(() => isShown('Apple')).toBe(true)
      expect(page.getByTestId('empty').query()).toBeNull()
    })

    it('matches ignoring case, accents and punctuation, and uses label when given', async () => {
      await renderSelect(
        filterable({
          items: `
            <SelectItem value="cafe"><SelectItemText>Café-Bar</SelectItemText></SelectItem>
            <SelectItem value="nl" label="Netherlands"><SelectItemText>Holland</SelectItemText></SelectItem>`,
        }),
      )
      await userEvent.click(trigger())
      await userEvent.keyboard('CAFE b')
      await expect.poll(() => isShown('Café-Bar')).toBe(true)
      expect(isShown('Holland')).toBe(false)
      await userEvent.fill(input(), 'nether')
      await expect.poll(() => isShown('Holland')).toBe(true)
      expect(isShown('Café-Bar')).toBe(false)
    })

    it('arrows move a virtual highlight; Enter selects; arrows return to the input', async () => {
      const onValueChange = vi.fn()
      await renderSelect(filterable({ root: '@value-change="onValueChange"' }), () => ({
        onValueChange,
      }))
      await userEvent.click(trigger())
      await expect.element(input()).toHaveFocus()
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(option('Apple')).toHaveAttribute('data-highlighted', '')
      await expect.element(input()).toHaveFocus()
      await expect
        .element(input())
        .toHaveAttribute('aria-activedescendant', option('Apple').element().id)
      await expect.element(input()).not.toHaveAttribute('data-highlighted')
      await userEvent.keyboard('{ArrowUp}')
      await expect.element(option('Apple')).not.toHaveAttribute('data-highlighted')
      await expect.element(input()).not.toHaveAttribute('aria-activedescendant')
      await userEvent.keyboard('{ArrowUp}')
      await expect.element(option('Cherry')).toHaveAttribute('data-highlighted', '')
      await userEvent.keyboard('{Enter}')
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      await expect.element(page.getByTestId('value')).toHaveTextContent('Cherry')
      expect(onValueChange).toHaveBeenCalledWith(
        'cherry',
        expect.objectContaining({ reason: 'item-press' }),
      )
    })

    it('Enter without a highlight does nothing; Space selects on an empty input only', async () => {
      await renderSelect(filterable())
      await userEvent.click(trigger())
      await userEvent.keyboard('{Enter}')
      await expect.element(page.getByRole('dialog')).toBeVisible()
      await userEvent.keyboard('{ArrowDown}{ArrowDown} ')
      await expect.element(page.getByTestId('value')).toHaveTextContent('Banana')
      await userEvent.click(trigger())
      await userEvent.keyboard('b ')
      await expect.element(input()).toHaveValue('b ')
      await expect.element(page.getByRole('dialog')).toBeVisible()
    })

    it('autoHighlight highlights the first match while filtering', async () => {
      await renderSelect(filterable({ provider: 'auto-highlight' }))
      await userEvent.click(trigger())
      await expect.element(option('Apple')).not.toHaveAttribute('data-highlighted')
      await userEvent.keyboard('ch')
      await expect.element(option('Cherry')).toHaveAttribute('data-highlighted', '')
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(option('Cherry')).toHaveAttribute('data-highlighted', '')
    })

    it('autoHighlight="always" highlights the first item on open', async () => {
      await renderSelect(filterable({ provider: 'auto-highlight="always"' }))
      await userEvent.click(trigger())
      await expect.element(option('Apple')).toHaveAttribute('data-highlighted', '')
    })

    it('opens on the selected item and resets the query once closed', async () => {
      const onQuery = vi.fn()
      await renderSelect(
        filterable({ provider: '@value-change="onQuery"', root: 'default-value="banana"' }),
        () => ({ onQuery }),
      )
      await userEvent.click(trigger())
      await expect.element(option('Banana')).toHaveAttribute('data-highlighted', '')
      await userEvent.keyboard('che')
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      await expect
        .poll(() => onQuery.mock.lastCall)
        .toEqual(['', expect.objectContaining({ reason: 'popup-close' })])
      await userEvent.click(trigger())
      await expect.element(input()).toHaveValue('')
      await expect.poll(() => isShown('Apple')).toBe(true)
    })

    it('hides groups without matches', async () => {
      await renderSelect(
        filterable({
          items: `
            <SelectGroup data-testid="g1"><SelectGroupLabel>Red</SelectGroupLabel>
              <SelectItem value="cherry">Cherry</SelectItem></SelectGroup>
            <SelectGroup data-testid="g2"><SelectGroupLabel>Yellow</SelectGroupLabel>
              <SelectItem value="banana">Banana</SelectItem></SelectGroup>`,
        }),
      )
      await userEvent.click(trigger())
      await userEvent.keyboard('ban')
      await expect.element(page.getByTestId('g1')).toHaveAttribute('hidden')
      await expect.element(page.getByTestId('g2')).not.toHaveAttribute('hidden')
    })

    it('multiple: an item press clears the query and keeps the popup open', async () => {
      const onQuery = vi.fn()
      await renderSelect(
        filterable({ provider: '@value-change="onQuery"', root: 'multiple' }),
        () => ({ onQuery }),
      )
      await userEvent.click(trigger())
      await userEvent.keyboard('ch')
      await userEvent.click(option('Cherry'))
      await expect.element(input()).toHaveValue('')
      expect(onQuery).toHaveBeenLastCalledWith(
        '',
        expect.objectContaining({ reason: 'input-clear', isItemPress: true }),
      )
      await expect.element(page.getByRole('dialog')).toBeVisible()
      await expect.element(option('Cherry')).toHaveAttribute('aria-selected', 'true')
      await expect.element(input()).toHaveFocus()

      await userEvent.keyboard('ban{ArrowDown}{Enter}')
      await expect.element(option('Banana')).toHaveAttribute('aria-selected', 'true')
      await expect.element(input()).toHaveValue('')
      await expect.element(option('Banana')).toHaveAttribute('data-highlighted', '')
    })

    it('keeps a keyboard highlight when a layout change moves the item out from under the pointer', async () => {
      await renderSelect(filterable())
      await userEvent.click(trigger())
      await userEvent.keyboard('ban{ArrowDown}')
      await expect.element(option('Banana')).toHaveAttribute('data-highlighted', '')
      option('Banana')
        .element()
        .dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }))
      await expect.element(option('Banana')).toHaveAttribute('data-highlighted', '')

      await userEvent.hover(option('Banana'))
      option('Banana')
        .element()
        .dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }))
      await expect.element(option('Banana')).not.toHaveAttribute('data-highlighted')
    })

    it('multiple: canceling the clear keeps the query', async () => {
      const onQuery = (_: string, details: Select.SelectFilterProviderChangeEventDetails) => {
        if (details.isItemPress) details.cancel()
      }
      await renderSelect(
        filterable({ provider: '@value-change="onQuery"', root: 'multiple' }),
        () => ({ onQuery }),
      )
      await userEvent.click(trigger())
      await userEvent.keyboard('ch')
      await userEvent.click(option('Cherry'))
      await expect.element(option('Cherry')).toHaveAttribute('aria-selected', 'true')
      await expect.element(input()).toHaveValue('ch')
    })

    it('supports a controlled query, a custom filter and filter=null', async () => {
      const query = ref('')
      const { startsWith } = Select.useFilter()
      const filterFn = ref<((t: string, q: string) => boolean) | null>((t, q) => startsWith(t, q))
      await renderSelect(filterable({ provider: 'v-model="query" :filter="filterFn"' }), () => ({
        query,
        filterFn,
      }))
      await userEvent.click(trigger())
      await userEvent.keyboard('err')
      expect(query.value).toBe('err')
      await expect.poll(() => isShown('Cherry')).toBe(false)
      query.value = 'b'
      await expect.element(input()).toHaveValue('b')
      await expect.poll(() => isShown('Banana')).toBe(true)
      expect(isShown('Apple')).toBe(false)
      filterFn.value = null
      await expect.poll(() => isShown('Apple')).toBe(true)
    })

    it('Shift+Tab closes and returns focus to the trigger', async () => {
      await renderSelect(filterable())
      await userEvent.click(trigger())
      await expect.element(input()).toHaveFocus()
      await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      await expect.element(trigger()).toHaveFocus()
    })

    it('typing on the closed trigger still selects', async () => {
      await renderSelect(filterable())
      await userEvent.click(trigger())
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      trigger().element().focus()
      await userEvent.keyboard('c')
      await expect.element(page.getByTestId('value')).toHaveTextContent('Cherry')
      expect(page.getByTestId('popup').query()).toBeNull()
    })

    it('parts outside FilterProvider throw', async () => {
      vi.spyOn(console, 'warn').mockImplementation(() => {})
      await expect(
        render({
          components,
          template: `<SelectRoot><SelectInput /></SelectRoot>`,
        }),
      ).rejects.toThrow('<Select.Input> must be used within <Select.FilterProvider>')
    })

    it('works inside a Dialog: selecting keeps the dialog open; Escape closes in order', async () => {
      const dialogOpen = ref(true)
      await render({
        components: {
          ...components,
          DialogRoot: Dialog.Root,
          DialogPortal: Dialog.Portal,
          DialogPopup: Dialog.Popup,
        },
        setup: () => ({ items, dialogOpen }),
        template: `
          <DialogRoot v-model:open="dialogOpen">
            <DialogPortal>
              <DialogPopup class="dialog" data-testid="dialog">${filterable()}</DialogPopup>
            </DialogPortal>
          </DialogRoot>`,
      })
      await userEvent.click(trigger())
      await expect.element(input()).toHaveFocus()
      await userEvent.keyboard('blue{ArrowDown}{Enter}')
      await expect.element(page.getByTestId('value')).toHaveTextContent('Blueberry')
      expect(dialogOpen.value).toBe(true)
      await userEvent.click(trigger())
      await expect.element(input()).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      expect(dialogOpen.value).toBe(true)
      await userEvent.keyboard('{Escape}')
      await expect.poll(() => dialogOpen.value).toBe(false)
    })
  })

  describe('Portal', () => {
    it('renders a div wrapper inside the teleport that accepts attributes', async () => {
      await renderSelect(`
        <SelectRoot default-open>
          <SelectTrigger aria-label="Fruit" data-testid="trigger" />
          <SelectPortal class="portal" data-testid="portal" style="z-index: 3">
            <SelectPositioner>
              <SelectPopup data-testid="popup"><SelectItem value="a">A</SelectItem></SelectPopup>
            </SelectPositioner>
          </SelectPortal>
        </SelectRoot>`)
      const portal = page.getByTestId('portal')
      await expect.element(portal).toHaveClass('portal')
      expect(portal.element().tagName).toBe('DIV')
      expect(portal.element().parentElement).toBe(document.body)
      expect((portal.element() as HTMLElement).style.zIndex).toBe('3')
      expect(portal.element().contains(page.getByTestId('popup').element())).toBe(true)
    })

    it('replaces the wrapper element with as', async () => {
      await renderSelect(`
        <SelectRoot default-open>
          <SelectTrigger aria-label="Fruit" />
          <SelectPortal as="section" data-testid="portal">
            <SelectPositioner><SelectPopup><SelectItem value="a">A</SelectItem></SelectPopup></SelectPositioner>
          </SelectPortal>
        </SelectRoot>`)
      await expect.element(page.getByTestId('portal')).toBeInTheDocument()
      expect(page.getByTestId('portal').element().tagName).toBe('SECTION')
    })
  })

  describe('aligned positioning', () => {
    it('falls back to anchored positioning when the trigger is within 20px of the top', async () => {
      await renderSelect(basic())
      expect(trigger().element().getBoundingClientRect().top).toBeLessThan(20)
      await userEvent.click(trigger())
      await expect.element(page.getByTestId('positioner')).toHaveAttribute('data-side', 'bottom')
      await expect.element(trigger()).toHaveAttribute('data-popup-side', 'bottom')
    })

    it('falls back to anchored positioning when the trigger is within 20px of the bottom', async () => {
      await renderSelect(basic({ before: '<div style="height: calc(100vh - 32px)"></div>' }))
      const bottom = trigger().element().getBoundingClientRect().bottom
      expect(bottom).toBeGreaterThan(document.documentElement.clientHeight - 20)
      expect(bottom).toBeLessThanOrEqual(document.documentElement.clientHeight)
      await userEvent.click(trigger())
      await expect.element(page.getByTestId('positioner')).toHaveAttribute('data-side', 'top')
      await expect.element(trigger()).toHaveAttribute('data-popup-side', 'top')
    })

    it('falls back below a 100px default min-height and honors min-height on the positioner', async () => {
      const before = '<div style="height: calc(100vh - 90px)"></div>'
      const view = await renderSelect(basic({ before }))
      await userEvent.click(trigger())
      await expect.element(page.getByTestId('positioner')).not.toHaveAttribute('data-side', 'none')
      view.unmount()

      await renderSelect(basic({ before, positioner: 'style="min-height: 40px"' }))
      await userEvent.click(trigger())
      await expect.element(page.getByTestId('positioner')).toHaveAttribute('data-side', 'none')
      const valueRect = page.getByTestId('value').element().getBoundingClientRect()
      await expect
        .poll(() => {
          const rect = option('Apple').element().querySelector('div')!.getBoundingClientRect()
          return Math.abs(rect.top + rect.height / 2 - (valueRect.top + valueRect.height / 2))
        })
        .toBeLessThan(2)
    })

    it('sets --available-height to the room for the whole popup, padding included', async () => {
      await renderSelect(
        basic({
          before: '<div style="height: 200px"></div>',
          popup:
            'style="box-sizing: border-box; padding: 8px 0; border: 1px solid; display: flex; flex-direction: column; max-height: var(--available-height)"',
        }),
      )
      await userEvent.click(trigger())
      await expect.element(page.getByTestId('positioner')).toHaveAttribute('data-side', 'none')
      const list = page.getByTestId('list').element() as HTMLElement
      const popup = page.getByTestId('popup').element() as HTMLElement
      await expect.poll(() => list.scrollHeight - list.clientHeight).toBe(0)
      expect(popup.scrollHeight - popup.clientHeight).toBe(0)
      expect(list.getBoundingClientRect().height).toBeCloseTo(list.scrollHeight, 0)
    })

    it('keeps the fallback position while the popup closes', async () => {
      const onOutside = vi.fn()
      await renderSelect(basic({ root: ':modal="false"' }))
      page.getByTestId('outside').element().addEventListener('click', onOutside)
      await userEvent.click(trigger())
      await expect.element(page.getByTestId('positioner')).toHaveAttribute('data-side', 'bottom')
      await userEvent.click(page.getByTestId('outside'))
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      expect(onOutside).toHaveBeenCalled()
    })

    it('honors object-form collisionPadding', async () => {
      const many = Array.from({ length: 30 }, (_, i) => `Item ${i + 1}`)
      await renderSelect(
        `
        ${spacer}
        <SelectRoot default-value="Item 25">
          <SelectTrigger aria-label="Many" data-testid="trigger">
            <SelectValue data-testid="value" />
          </SelectTrigger>
          <SelectPortal>
            <SelectPositioner data-testid="positioner" :collision-padding="{ top: 30, left: 12 }">
              <SelectPopup>
                <SelectList>
                  <SelectItem v-for="label in many" :key="label" class="item" :value="label">
                    <SelectItemText>{{ label }}</SelectItemText>
                  </SelectItem>
                </SelectList>
              </SelectPopup>
            </SelectPositioner>
          </SelectPortal>
        </SelectRoot>`,
        () => ({ many }),
      )
      await userEvent.click(trigger())
      await expect.element(option('Item 25')).toHaveFocus()
      const positioner = page.getByTestId('positioner').element() as HTMLElement
      await expect.poll(() => positioner.getBoundingClientRect().top).toBeCloseTo(30, 0)
      expect(positioner.getBoundingClientRect().left).toBeGreaterThanOrEqual(12)
      expect(positioner.style.getPropertyValue('--available-width')).toBe(
        `${document.documentElement.clientWidth - 12}px`,
      )
    })
  })

  describe('exported enums', () => {
    it('match the attributes the parts render', async () => {
      await renderSelect(basic({ root: 'default-open default-value="apple"' }))
      await expect.element(listbox()).toBeVisible()
      const has = (id: string, attr: string) => page.getByTestId(id).element().hasAttribute(attr)
      expect(has('trigger', Select.SelectTriggerDataAttributes.popupOpen)).toBe(true)
      expect(has('icon', Select.SelectIconDataAttributes.popupOpen)).toBe(true)
      expect(has('positioner', Select.SelectPositionerDataAttributes.open)).toBe(true)
      expect(has('popup', Select.SelectPopupDataAttributes.open)).toBe(true)
      expect(has('indicator-apple', Select.SelectItemIndicatorDataAttributes.selected)).toBe(true)
      expect(option('Apple').element().hasAttribute(Select.SelectItemDataAttributes.selected)).toBe(
        true,
      )
      expect(Select.SelectValueDataAttributes.placeholder).toBe('data-placeholder')
      expect(Select.SelectBackdropDataAttributes.startingStyle).toBe('data-starting-style')
      expect(Select.SelectArrowDataAttributes.uncentered).toBe('data-uncentered')
      expect(Select.SelectScrollUpArrowDataAttributes.visible).toBe('data-visible')
      expect(Select.SelectScrollDownArrowDataAttributes.direction).toBe('data-direction')
      expect(Select.SelectInputDataAttributes.highlighted).toBe('data-highlighted')
      expect(Select.SelectClearDataAttributes.disabled).toBe('data-disabled')
      expect(Select.SelectSeparatorDataAttributes.orientation).toBe('data-orientation')
      expect(Select.SelectPositionerCssVariables).toEqual({
        availableWidth: '--available-width',
        availableHeight: '--available-height',
        anchorWidth: '--anchor-width',
        anchorHeight: '--anchor-height',
        transformOrigin: '--transform-origin',
      })
    })
  })

  describe('useFilter', () => {
    it('compares ignoring case, accents and punctuation', () => {
      const { contains, startsWith, endsWith } = Select.useFilter()
      expect(contains('Crème Brûlée', 'creme')).toBe(true)
      expect(contains("Rock'n'Roll", 'rock n roll')).toBe(true)
      expect(startsWith('Banana', 'ba')).toBe(true)
      expect(startsWith('Banana', 'na')).toBe(false)
      expect(endsWith('Banana', 'NA')).toBe(true)
    })
  })
})
