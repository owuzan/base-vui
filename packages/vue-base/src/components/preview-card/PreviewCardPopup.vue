<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import type { Align, Side } from '../../internal/floating'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import type { TransitionStatus } from '../../internal/transition'
import { dataAttrs, mergeProps } from '../../utils'
import {
  useOptionalPreviewCardPositionerContext,
  usePreviewCardRootContext,
  type PreviewCardInstantType,
} from './context'

export type PreviewCardPopupProps = PrimitiveProps

export interface PreviewCardPopupState {
  open: boolean
  side: Side | undefined
  align: Align | undefined
  instant: PreviewCardInstantType
  transitionStatus: TransitionStatus
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<PreviewCardPopupProps>(), { as: 'div' })
defineSlots<{ default?: (state: PreviewCardPopupState) => unknown }>()

const attrs = useAttrs()
const ctx = usePreviewCardRootContext('Popup')
const positioner = useOptionalPreviewCardPositionerContext()
const { forwardRef } = useForwardElement(ctx.popupEl)

const state = computed<PreviewCardPopupState>(() => ({
  open: ctx.open.value,
  side: positioner?.side.value,
  align: positioner?.align.value,
  instant: ctx.instant.value,
  transitionStatus: ctx.transitionStatus.value,
}))

const rootProps = computed(() =>
  mergeProps(
    { hidden: !ctx.mounted.value || undefined },
    ctx.transitionAttrs.value,
    dataAttrs({
      open: ctx.open.value,
      closed: !ctx.open.value,
      side: state.value.side,
      align: state.value.align,
      instant: ctx.instant.value,
    }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
