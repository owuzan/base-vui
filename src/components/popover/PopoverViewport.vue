<script setup lang="ts">
import { PopupViewport, type PopupViewportState } from '../../internal/floating'
import type { PrimitiveProps } from '../../internal/primitive'
import { usePopoverRootContext } from './context'

export type PopoverViewportProps = PrimitiveProps
export type PopoverViewportState = PopupViewportState

withDefaults(defineProps<PopoverViewportProps>(), { as: 'div' })
defineSlots<{ default?: (state: PopoverViewportState) => unknown }>()
const ctx = usePopoverRootContext('Viewport')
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
