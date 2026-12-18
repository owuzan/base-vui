<script setup lang="ts">
import { PopupViewport, type PopupViewportState } from '../../internal/floating'
import type { PrimitiveProps } from '../../internal/primitive'
import { useTooltipRootContext } from './context'

export type TooltipViewportProps = PrimitiveProps
export type TooltipViewportState = PopupViewportState

withDefaults(defineProps<TooltipViewportProps>(), { as: 'div' })
defineSlots<{ default?: (state: TooltipViewportState) => unknown }>()
const ctx = useTooltipRootContext('Viewport')
const source = {
  open: () => ctx.open.value,
  mounted: () => ctx.mounted.value,
  activeTrigger: () => ctx.anchorTrigger.value,
  popupEl: () => ctx.popupEl.value,
  positionerEl: () => ctx.positionerEl.value,
}
</script>

<template>
  <PopupViewport
    v-slot="state"
    :as="as"
    :as-child="asChild"
    :instant="ctx.instant.value"
    :source="source"
  >
    <slot v-bind="state" />
  </PopupViewport>
</template>
