<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { useSelectRootContext } from './context'

export interface SelectValueProps extends PrimitiveProps {
  /** Text shown when no value is selected. */
  placeholder?: string
}

export interface SelectValueState {
  value: unknown
  /** Label of the selected value(s), joined with `, ` when `multiple`. */
  label: string
  placeholder: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<SelectValueProps>(), { as: 'span' })
defineSlots<{ default?: (state: SelectValueState) => unknown }>()

const attrs = useAttrs()
const ctx = useSelectRootContext('Value')
const { forwardRef } = useForwardElement(ctx.valueEl)

const label = computed(() => {
  const value = ctx.value.value
  if (ctx.multiple.value) {
    return (Array.isArray(value) ? value : []).map((v) => ctx.getLabel(v)).join(', ')
  }
  return ctx.getLabel(value)
})

const state = computed<SelectValueState>(() => ({
  value: ctx.value.value,
  label: label.value,
  placeholder: !ctx.hasValue.value,
}))
const text = computed(() => (!label.value && props.placeholder ? props.placeholder : label.value))
const rootProps = computed(() => mergeProps(dataAttrs({ placeholder: !ctx.hasValue.value }), attrs))
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state">{{ text }}</slot>
  </Primitive>
</template>
