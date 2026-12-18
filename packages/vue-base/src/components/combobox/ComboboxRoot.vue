<script setup lang="ts">
import { computed, nextTick } from 'vue'
import { useControllableState, visuallyHidden } from '../../utils'
import type {
  ComboboxChangeEventDetails,
  ComboboxHighlightEventDetails,
  ComboboxItemValue,
  ComboboxOpenChangeEventDetails,
} from './context'
import {
  defaultItemToStringLabel,
  getItemCollection,
  type ComboboxFilterFn,
  type ComboboxItemCollection,
} from './filter'
import { useComboboxRoot } from './useComboboxRoot'

export interface ComboboxRootProps {
  /** Selected value (controlled). Use with `v-model`. An array when `multiple`. */
  modelValue?: ComboboxItemValue
  /** Initially selected value (uncontrolled). */
  defaultValue?: ComboboxItemValue
  /** Input text (controlled). Use with `v-model:inputValue`. */
  inputValue?: string | number | readonly string[]
  /** Initial input text (uncontrolled). Defaults to the label of the selected value. */
  defaultInputValue?: string | number | readonly string[]
  /** Whether the popup is open (controlled). Use with `v-model:open`. */
  open?: boolean
  /** Whether the popup is initially open (uncontrolled). */
  defaultOpen?: boolean
  /** Whether multiple items can be selected. */
  multiple?: boolean
  /** Items to display: a flat array, `{ value, items }` groups or a `createItems()` collection. */
  items?: readonly unknown[] | ComboboxItemCollection
  /** Externally filtered items, used instead of filtering `items` internally. */
  filteredItems?: readonly unknown[]
  /** Matches items against the query. `null` disables filtering. Defaults to `contains`. */
  filter?: ComboboxFilterFn | null
  /** Maximum number of items to display. `-1` means no limit. */
  limit?: number
  /** Locale used by the default filter. */
  locale?: Intl.LocalesArgument
  /** Whether the first matching item is highlighted automatically while filtering. */
  autoHighlight?: boolean
  /** Whether moving the pointer over items highlights them. */
  highlightItemOnHover?: boolean
  /** Whether arrow key navigation loops through the input at the ends of the list. */
  loopFocus?: boolean
  /** Locks page scroll and makes outside content inert while open. */
  modal?: boolean
  /** Whether the list is rendered inline, without a popup. */
  inline?: boolean
  /** Whether items are laid out in rows (`Combobox.Row`); the list gets `role="grid"`. */
  grid?: boolean
  /** Whether the popup opens when the input is clicked. */
  openOnInputClick?: boolean
  /** Whether the items are externally virtualized; pair it with `useFilteredItems()`. */
  virtualized?: boolean
  /** Converts an item to the text shown in the input. `{ value, label }` objects use `label`. */
  itemToStringLabel?: (itemValue: ComboboxItemValue) => string
  /** Converts an item to the submitted form value. `{ value, label }` objects use `value`. */
  itemToStringValue?: (itemValue: ComboboxItemValue) => string
  /** Custom equality between an item and the selected value. Defaults to `Object.is`. */
  isItemEqualToValue?: (itemValue: ComboboxItemValue, value: ComboboxItemValue) => boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  /** Identifies the field when a form is submitted. */
  name?: string
  /** Id of the form that owns the hidden input. */
  form?: string
  /** Id of the input. */
  id?: string
  /** Browser autofill hint for the hidden form input. */
  autoComplete?: string
}

export interface ComboboxRootState {
  open: boolean
  value: ComboboxItemValue
  inputValue: string
}

const props = withDefaults(defineProps<ComboboxRootProps>(), {
  modelValue: undefined,
  defaultValue: undefined,
  inputValue: undefined,
  defaultInputValue: undefined,
  open: undefined,
  defaultOpen: false,
  filter: undefined,
  limit: -1,
  highlightItemOnHover: true,
  loopFocus: true,
  openOnInputClick: true,
})

const emit = defineEmits<{
  'update:modelValue': [value: ComboboxItemValue]
  valueChange: [value: ComboboxItemValue, details: ComboboxChangeEventDetails]
  'update:inputValue': [value: string]
  inputValueChange: [value: string, details: ComboboxChangeEventDetails]
  'update:open': [open: boolean]
  openChange: [open: boolean, details: ComboboxOpenChangeEventDetails]
  openChangeComplete: [open: boolean]
  itemHighlighted: [value: ComboboxItemValue, details: ComboboxHighlightEventDetails]
}>()

defineSlots<{ default?: (state: ComboboxRootState) => unknown }>()

const initialValue = props.defaultValue ?? (props.multiple ? [] : null)

const selected = useControllableState<unknown>({
  prop: () => props.modelValue,
  defaultProp: initialValue,
  onChange: (value) => emit('update:modelValue', value),
})
const open = useControllableState({
  prop: () => props.open,
  defaultProp: props.defaultOpen,
  onChange: (value) => emit('update:open', value),
})

const toText = (value: string | number | readonly string[] | undefined) =>
  value === undefined ? undefined : String(value)

const { context, actions, hiddenInputEl } = useComboboxRoot(
  'combobox',
  props,
  {
    open,
    selected,
    inputValue: useControllableState({
      prop: () => toText(props.inputValue),
      defaultProp: () => {
        if (props.defaultInputValue !== undefined) return String(props.defaultInputValue)
        const current = props.modelValue !== undefined ? props.modelValue : initialValue
        if (props.multiple || current == null) return ''
        const source = getItemCollection(props.items)
        const item = source?.findByValue(current)
        if (source && item !== undefined) return source.getLabel(item)
        return (props.itemToStringLabel ?? defaultItemToStringLabel)(current)
      },
      onChange: (value) => emit('update:inputValue', value),
    }),
  },
  {
    openChange: (value, details) => emit('openChange', value, details),
    openChangeComplete: (value) => emit('openChangeComplete', value),
    valueChange: (value, details) => emit('valueChange', value, details),
    inputValueChange: (value, details) => emit('inputValueChange', value, details),
    itemHighlighted: (value, details) => emit('itemHighlighted', value, details),
  },
)

const serialized = computed(() =>
  context.selectedValues.value.map((value) => context.itemToStringValue(value)),
)

defineExpose({
  ...actions,
  /** The hidden input that carries the form value (Base UI `inputRef`). */
  inputRef: hiddenInputEl,
})

function onHiddenAutofill(event: Event) {
  const el = event.target as HTMLInputElement
  if (context.multiple.value) return
  const text = el.value.toLowerCase()
  const matches = (label: string | null | undefined) => label?.trim().toLowerCase() === text
  let match = context
    .registeredValues()
    .find(
      (value) =>
        matches(context.itemToStringValue(value)) || matches(context.itemToStringLabel(value)),
    )
  match ??= context.collection.items.value.find((item) => matches(item.element.textContent))?.data
    .value
  if (match != null) context.commitValue(match, 'none', event)
  nextTick(() => {
    el.value = serialized.value.join(',')
  })
}

function onHiddenFocus() {
  const target = context.hasExternalInput.value ? context.inputEl.value : context.triggerEl.value
  target?.focus()
}
</script>

<template>
  <slot
    :open="context.open.value"
    :value="context.value.value"
    :input-value="context.inputValue.value"
  />
  <input
    ref="hiddenInputEl"
    :name="context.multiple.value ? undefined : context.name.value"
    :form="context.form.value"
    :value="serialized.join(',')"
    :required="context.required.value"
    :disabled="context.disabled.value"
    :readonly="context.readOnly.value"
    :autocomplete="autoComplete"
    tabindex="-1"
    aria-hidden="true"
    :style="visuallyHidden"
    @focus="onHiddenFocus"
    @input="onHiddenAutofill"
  />
  <template v-if="context.multiple.value && context.name.value">
    <input
      v-for="(item, index) in serialized"
      :key="index"
      type="hidden"
      :name="context.name.value"
      :form="context.form.value"
      :value="item"
    />
  </template>
</template>
