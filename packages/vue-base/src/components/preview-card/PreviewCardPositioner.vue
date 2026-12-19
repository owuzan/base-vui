<script setup lang="ts">
import { useAttrs } from 'vue'
import {
  useFloatingPositioner,
  type Align,
  type FloatingPositionerProps,
  type Side,
} from '../../internal/floating'
import { Primitive } from '../../internal/primitive'
import {
  providePreviewCardPositionerContext,
  usePreviewCardRootContext,
  type PreviewCardInstantType,
} from './context'

export type PreviewCardPositionerProps = FloatingPositionerProps

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<PreviewCardPositionerProps>(), {
  as: 'div',
  side: 'bottom',
  align: 'center',
  anchor: undefined,
  collisionAvoidance: undefined,
})
export interface PreviewCardPositionerState {
  open: boolean
  side: Side
  align: Align
  anchorHidden: boolean
  instant: PreviewCardInstantType
}

defineSlots<{ default?: (state: PreviewCardPositionerState) => unknown }>()

const ctx = usePreviewCardRootContext('Positioner')
const { forwardRef, positioner, context, rootProps } = useFloatingPositioner({
  props,
  attrs: useAttrs(),
  open: () => ctx.open.value,
  mounted: () => ctx.mounted.value,
  anchor: () => ctx.anchor.value,
  positionerEl: ctx.positionerEl,
  state: () => ({ instant: ctx.instant.value }),
})
providePreviewCardPositionerContext(context)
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
