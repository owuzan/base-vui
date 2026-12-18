<script setup lang="ts" generic="Value = unknown">
import { useControllableState } from '../../utils'
import {
  provideListboxRootContext,
  type ListboxMultiple,
  type ListboxOrientation,
  type ListboxRootChangeEventDetails,
  type ListboxRootHighlightEventDetails,
} from './context'
import { useListboxRoot } from './useListboxRoot'

export interface ListboxRootProps<Value = unknown> {
  /** The selected value (controlled, `v-model`). An array when `multiple` is set. */
  modelValue?: Value | readonly Value[] | null
  /** The initially selected value (uncontrolled). */
  defaultValue?: Value | readonly Value[] | null
  /**
   * Whether multiple items can be selected. `true` toggles each item independently; `'opt-in'`
   * replaces the selection on press unless a modifier key is held.
   */
  multiple?: ListboxMultiple
  /** Whether moving focus with arrow keys, Home, End or typeahead selects the focused item. */
  activateOnFocus?: boolean
  /** The orientation of the listbox for keyboard navigation. */
  orientation?: ListboxOrientation
  /** Whether the component should ignore user interaction. */
  disabled?: boolean
}

/** Base UI exposes no state for this part. */
export type ListboxRootState = Record<string, never>

const props = withDefaults(defineProps<ListboxRootProps<Value>>(), {
  modelValue: undefined,
  defaultValue: undefined,
  multiple: false,
  activateOnFocus: false,
  orientation: 'vertical',
  disabled: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: Value | Value[] | null]
  valueChange: [value: Value | Value[] | null, details: ListboxRootChangeEventDetails]
  itemHighlighted: [value: Value | null | undefined, details: ListboxRootHighlightEventDetails]
}>()

defineSlots<{ default?: () => unknown }>()

const value = useControllableState<unknown>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue ?? (props.multiple !== false ? [] : null),
  onChange: (next) => emit('update:modelValue', next as Value | Value[] | null),
})

provideListboxRootContext(
  useListboxRoot({
    value,
    controlled: () => props.modelValue !== undefined,
    multiple: () => props.multiple,
    activateOnFocus: () => props.activateOnFocus,
    orientation: () => props.orientation,
    disabled: () => props.disabled,
    onValueChange: (next, details) => emit('valueChange', next as Value | Value[] | null, details),
    onItemHighlighted: (next, details) =>
      emit('itemHighlighted', next as Value | null | undefined, details),
  }),
)
</script>

<template>
  <slot />
</template>
