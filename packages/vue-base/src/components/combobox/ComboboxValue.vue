<script setup lang="ts">
import { computed } from 'vue'
import { useComboboxRootContext, type ComboboxItemValue } from './context'

export interface ComboboxValueProps {
  /** Combobox only. Text shown when nothing is selected, unless `items` has an item whose value is `null`. */
  placeholder?: string
}

export interface ComboboxValueState {
  value: ComboboxItemValue
}

defineProps<ComboboxValueProps>()
defineSlots<{
  default?: (state: ComboboxValueState) => unknown
  placeholder?: () => unknown
}>()

const ctx = useComboboxRootContext('Value')

const text = computed(() => {
  if (ctx.variant === 'autocomplete') return ctx.inputValue.value
  if (!ctx.hasValue.value) return ctx.nullItemLabel.value ?? ''
  return ctx.selectedValues.value.map((value) => ctx.itemToStringLabel(value)).join(', ')
})
</script>

<template>
  <slot :value="ctx.value.value">
    <template v-if="ctx.variant === 'autocomplete' || text">{{ text }}</template>
    <slot v-else name="placeholder">{{ placeholder }}</slot>
  </slot>
</template>
