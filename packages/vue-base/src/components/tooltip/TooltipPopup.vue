<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import type { Align, Side } from '../../internal/floating'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import type { TransitionStatus } from '../../internal/transition'
import { dataAttrs, mergeProps } from '../../utils'
import {
  useOptionalTooltipPositionerContext,
  useTooltipRootContext,
  type TooltipInstantType,
} from './context'

export type TooltipPopupProps = PrimitiveProps

export interface TooltipPopupState {
  open: boolean
  side: Side | undefined
  align: Align | undefined
  instant: TooltipInstantType | undefined
  transitionStatus: TransitionStatus
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<TooltipPopupProps>(), { as: 'div' })
defineSlots<{ default?: (state: TooltipPopupState) => unknown }>()

const attrs = useAttrs()
const ctx = useTooltipRootContext('Popup')
const positioner = useOptionalTooltipPositionerContext()
const { forwardRef } = useForwardElement(ctx.popupEl)

const state = computed<TooltipPopupState>(() => ({
  open: ctx.open.value,
  side: positioner?.side.value,
  align: positioner?.align.value,
  instant: ctx.instant.value,
  transitionStatus: ctx.transitionStatus.value,
}))

const rootProps = computed(() =>
  mergeProps(
    { id: ctx.popupId.value, role: 'tooltip', hidden: !ctx.mounted.value || undefined },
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
