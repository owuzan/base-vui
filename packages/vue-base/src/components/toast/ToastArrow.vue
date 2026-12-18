<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useFloatingArrow, type Align, type Side } from '../../internal/floating'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { useToastPositionerContext } from './context'

export type ToastArrowProps = PrimitiveProps

export interface ToastArrowState {
  side: Side
  align: Align
  uncentered: boolean
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<ToastArrowProps>(), { as: 'div' })
defineSlots<{ default?: (state: ToastArrowState) => unknown }>()

const positioner = useToastPositionerContext('Arrow')
const { forwardRef, rootProps } = useFloatingArrow({
  positioner,
  arrowEl: positioner.arrowEl,
  attrs: useAttrs(),
})
const state = computed<ToastArrowState>(() => ({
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
