<script setup lang="ts">
import { useAttrs } from 'vue'
import { useFloatingArrow, type Align, type Side } from '../../internal/floating'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { usePopoverPositionerContext, usePopoverRootContext } from './context'

export type PopoverArrowProps = PrimitiveProps

export interface PopoverArrowState {
  open: boolean
  side: Side
  align: Align
  uncentered: boolean
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<PopoverArrowProps>(), { as: 'div' })
defineSlots<{ default?: (state: PopoverArrowState) => unknown }>()

const ctx = usePopoverRootContext('Arrow')
const positioner = usePopoverPositionerContext('Arrow')
const { forwardRef, rootProps } = useFloatingArrow({
  positioner,
  arrowEl: positioner.arrowEl,
  attrs: useAttrs(),
  open: () => ctx.open.value,
})
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot
      :open="ctx.open.value"
      :side="positioner.side.value"
      :align="positioner.align.value"
      :uncentered="positioner.arrowUncentered.value"
    />
  </Primitive>
</template>
