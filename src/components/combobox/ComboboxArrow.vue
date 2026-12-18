<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useFloatingArrow } from '../../internal/floating'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { useComboboxPositionerContext, useComboboxRootContext } from './context'

export type ComboboxArrowProps = PrimitiveProps

export interface ComboboxArrowState {
  open: boolean
  side: string
  align: string
  uncentered: boolean
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<ComboboxArrowProps>(), { as: 'div' })
defineSlots<{ default?: (state: ComboboxArrowState) => unknown }>()

const ctx = useComboboxRootContext('Arrow')
const positioner = useComboboxPositionerContext('Arrow')
const { forwardRef, rootProps } = useFloatingArrow({
  positioner,
  arrowEl: positioner.arrowEl,
  attrs: useAttrs(),
  open: () => ctx.open.value,
})
const state = computed<ComboboxArrowState>(() => ({
  open: ctx.open.value,
  side: positioner.side.value,
  align: positioner.align.value,
  uncentered: positioner.arrowUncentered.value,
}))
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
