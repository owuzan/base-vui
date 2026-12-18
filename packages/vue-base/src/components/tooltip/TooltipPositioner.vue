<script setup lang="ts">
import { useAttrs } from 'vue'
import {
  useFloatingPositioner,
  type Align,
  type FloatingPositionerProps,
  type Side,
} from '../../internal/floating'
import { Primitive } from '../../internal/primitive'
import { provideTooltipPositionerContext, useTooltipRootContext } from './context'

export type TooltipPositionerProps = FloatingPositionerProps

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<TooltipPositionerProps>(), {
  as: 'div',
  side: 'top',
  align: 'center',
  anchor: undefined,
  collisionAvoidance: undefined,
})
export interface TooltipPositionerState {
  open: boolean
  side: Side
  align: Align
  anchorHidden: boolean
  instant: string | undefined
}

defineSlots<{ default?: (state: TooltipPositionerState) => unknown }>()

const ctx = useTooltipRootContext('Positioner')
const { forwardRef, positioner, context, rootProps } = useFloatingPositioner({
  props,
  attrs: useAttrs(),
  open: () => ctx.open.value,
  mounted: () => ctx.mounted.value,
  anchor: () => ctx.cursorAnchor.value,
  positionerEl: ctx.positionerEl,
})
provideTooltipPositionerContext(context)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot
      :open="ctx.open.value"
      :side="positioner.side.value"
      :align="positioner.align.value"
      :anchor-hidden="positioner.anchorHidden.value"
      :instant="ctx.instant.value"
    />
  </Primitive>
</template>
