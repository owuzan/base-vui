<script setup lang="ts">
import { useControllableState } from '../../utils'
import type { ComboboxItemValue } from '../combobox/context'
import type { ComboboxFilterFn } from '../combobox/filter'
import { useComboboxRoot } from '../combobox/useComboboxRoot'
import type {
  AutocompleteOpenChangeEventDetails,
  AutocompleteChangeEventDetails,
  AutocompleteHighlightEventDetails,
  AutocompleteMode,
} from './context'

export interface AutocompleteRootProps {
  /** Input text (controlled). Use with `v-model`. */
  modelValue?: string | number | readonly string[]
  /** Initial input text (uncontrolled). */
  defaultValue?: string | number | readonly string[]
  /** Whether the popup is open (controlled). Use with `v-model:open`. */
  open?: boolean
  /** Whether the popup is initially open (uncontrolled). */
  defaultOpen?: boolean
  /** Whether items are filtered (`list`, `both`) and/or completed inline (`both`, `inline`). */
  mode?: AutocompleteMode
  /** Items to display in the list: a flat array or an array of `{ value, items }` groups. */
  items?: readonly unknown[]
  /** Externally filtered items, used instead of filtering `items` internally. */
  filteredItems?: readonly unknown[]
  /** Matches items against the query. `null` disables filtering. Defaults to `contains`. */
  filter?: ComboboxFilterFn | null
  /** Maximum number of items to display. `-1` means no limit. */
  limit?: number
  /** Locale used by the default filter. */
  locale?: Intl.LocalesArgument
  /** `true` highlights the first match after typing; `'always'` always highlights it. */
  autoHighlight?: boolean | 'always'
  /** Keep the highlight when the pointer leaves the list. */
  keepHighlight?: boolean
  /** Whether moving the pointer over items highlights them. */
  highlightItemOnHover?: boolean
  /** Whether arrow key navigation loops through the input at the ends of the list. */
  loopFocus?: boolean
  /** Locks page scroll and makes outside content inert while open. */
  modal?: boolean
  /** Whether the list is rendered inline, without a popup. */
  inline?: boolean
  /** Whether items are laid out in rows (`Autocomplete.Row`). */
  grid?: boolean
  /** Whether the popup opens when the input is clicked. */
  openOnInputClick?: boolean
  /** Whether the items are externally virtualized; pair it with `useFilteredItems()`. */
  virtualized?: boolean
  /** Submit the owning form after an item is chosen. */
  submitOnItemClick?: boolean
  /** Converts an item to the input text. `{ value, label }` objects use `label`. */
  itemToStringValue?: (itemValue: ComboboxItemValue) => string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  /** Identifies the field when a form is submitted. */
  name?: string
  /** Id of the form that owns the input. */
  form?: string
  /** Id of the input. */
  id?: string
}

export interface AutocompleteRootState {
  open: boolean
  value: string
}

const props = withDefaults(defineProps<AutocompleteRootProps>(), {
  modelValue: undefined,
  defaultValue: '',
  open: undefined,
  defaultOpen: false,
  mode: 'list',
  filter: undefined,
  limit: -1,
  autoHighlight: false,
  highlightItemOnHover: true,
  loopFocus: true,
  openOnInputClick: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  valueChange: [value: string, details: AutocompleteChangeEventDetails]
  'update:open': [open: boolean]
  openChange: [open: boolean, details: AutocompleteOpenChangeEventDetails]
  openChangeComplete: [open: boolean]
  itemHighlighted: [value: ComboboxItemValue, details: AutocompleteHighlightEventDetails]
}>()

defineSlots<{ default?: (state: AutocompleteRootState) => unknown }>()

const { context, actions } = useComboboxRoot(
  'autocomplete',
  props,
  {
    open: useControllableState({
      prop: () => props.open,
      defaultProp: props.defaultOpen,
      onChange: (value) => emit('update:open', value),
    }),
    inputValue: useControllableState({
      prop: () => (props.modelValue === undefined ? undefined : String(props.modelValue)),
      defaultProp: String(props.defaultValue),
      onChange: (value) => emit('update:modelValue', value),
    }),
  },
  {
    openChange: (value, details) => emit('openChange', value, details),
    openChangeComplete: (value) => emit('openChangeComplete', value),
    valueChange: () => {},
    inputValueChange: (value, details) => emit('valueChange', value, details),
    itemHighlighted: (value, details) => emit('itemHighlighted', value, details),
  },
)

defineExpose({
  ...actions,
  /** The input element, which carries the form value (Base UI `inputRef`). */
  inputRef: context.inputEl,
})
</script>

<template>
  <slot :open="context.open.value" :value="context.inputValue.value" />
</template>
