<script setup lang="ts">
import { useAttrs } from 'vue'
import { useFloatingArrow, type Align, type Side } from '../../internal/floating'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { usePreviewCardPositionerContext, usePreviewCardRootContext } from './context'

export type PreviewCardArrowProps = PrimitiveProps

export interface PreviewCardArrowState {
  open: boolean
  side: Side
  align: Align
  uncentered: boolean
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<PreviewCardArrowProps>(), { as: 'div' })
defineSlots<{ default?: (state: PreviewCardArrowState) => unknown }>()

const ctx = usePreviewCardRootContext('Arrow')
const positioner = usePreviewCardPositionerContext('Arrow')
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
