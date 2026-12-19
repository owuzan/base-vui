<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils/mergeProps'
import { useControllableState } from '../../utils/useControllableState'
import { createChangeEventDetails, type FieldControlChangeEventDetails } from './changeEventDetails'
import type { FieldState } from './context'
import { useFieldControl } from './useFieldControl'

export type FieldControlValue = string | number | string[]

export interface FieldControlProps extends PrimitiveProps {
  id?: string
  name?: string
  disabled?: boolean
  /** Controlled value (`v-model`). */
  modelValue?: FieldControlValue
  /** Initial value when uncontrolled. */
  defaultValue?: FieldControlValue
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<FieldControlProps>(), {
  as: 'input',
  modelValue: undefined,
  defaultValue: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  valueChange: [value: string, details: FieldControlChangeEventDetails]
}>()

defineSlots<{ default?: (state: FieldState) => unknown }>()

const attrs = useAttrs()
const { forwardRef, element } = useForwardElement<HTMLInputElement>()

const value = useControllableState<FieldControlValue>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue ?? '',
  onChange: (next) => emit('update:modelValue', String(next)),
})

const control = useFieldControl({
  id: () => props.id,
  name: () => props.name,
  disabled: () => props.disabled,
  value: () => value.value,
  validationElement: element,
})

function onInput(event: Event) {
  const target = event.currentTarget as HTMLInputElement
  const next = target.value
  const details = createChangeEventDetails(event)
  emit('valueChange', next, details)
  if (details.isCanceled) {
    target.value = String(value.value)
    return
  }
  value.value = next
  control.onValueChange()
}

const rootProps = computed(() =>
  mergeProps(
    {
      ...control.controlProps.value,
      name: control.name.value,
      disabled: control.disabled.value || undefined,
      value: value.value,
      onInput,
      onFocus: control.onFocus,
      onBlur: control.onBlur,
    },
    control.stateAttrs.value,
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <template v-if="$slots.default" #default><slot v-bind="control.state.value" /></template>
  </Primitive>
</template>
