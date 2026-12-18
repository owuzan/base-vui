<script setup lang="ts">
import { useAttrs } from 'vue'
import { useFloatingArrow, type Align, type Side } from '../../internal/floating'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import {
  useTooltipPositionerContext,
  useTooltipRootContext,
  type TooltipInstantType,
} from './context'

export type TooltipArrowProps = PrimitiveProps

export interface TooltipArrowState {
  open: boolean
  side: Side
  align: Align
  uncentered: boolean
  instant: TooltipInstantType | undefined
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<TooltipArrowProps>(), { as: 'div' })
defineSlots<{ default?: (state: TooltipArrowState) => unknown }>()

const ctx = useTooltipRootContext('Arrow')
const positioner = useTooltipPositionerContext('Arrow')
const { forwardRef, rootProps } = useFloatingArrow({
  positioner,
  arrowEl: positioner.arrowEl,
  attrs: useAttrs(),
  open: () => ctx.open.value,
  state: () => ({ instant: ctx.instant.value }),
})
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot
      :open="ctx.open.value"
      :side="positioner.side.value"
      :align="positioner.align.value"
      :uncentered="positioner.arrowUncentered.value"
      :instant="ctx.instant.value"
    />
  </Primitive>
</template>
