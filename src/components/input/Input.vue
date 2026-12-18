<script setup lang="ts">
import FieldControl, { type FieldControlProps } from '../field/FieldControl.vue'
import type { FieldControlChangeEventDetails } from '../field/changeEventDetails'
import type { FieldState } from '../field/context'

export type InputProps = FieldControlProps

const props = withDefaults(defineProps<InputProps>(), {
  as: 'input',
  modelValue: undefined,
  defaultValue: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  valueChange: [value: string, details: FieldControlChangeEventDetails]
}>()

defineSlots<{ default?: (state: FieldState) => unknown }>()
</script>

<template>
  <FieldControl
    v-bind="props"
    @update:model-value="emit('update:modelValue', $event)"
    @value-change="(value, details) => emit('valueChange', value, details)"
  >
    <template v-if="$slots.default" #default="state"><slot v-bind="state" /></template>
  </FieldControl>
</template>
