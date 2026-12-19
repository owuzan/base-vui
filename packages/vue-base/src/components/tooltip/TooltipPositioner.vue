<script setup lang="ts">
import { computed, useAttrs } from 'vue'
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
const instant = computed(() =>
  ctx.trackCursorAxis() !== 'none' ? 'tracking-cursor' : ctx.instant.value,
)
const { forwardRef, positioner, context, rootProps } = useFloatingPositioner({
  props,
  attrs: useAttrs(),
  open: () => ctx.open.value,
  mounted: () => ctx.mounted.value,
  anchor: () => ctx.cursorAnchor.value,
  positionerEl: ctx.positionerEl,
  state: () => ({ instant: instant.value }),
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
      :instant="instant"
    />
  </Primitive>
</template>
