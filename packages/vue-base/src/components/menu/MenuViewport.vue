<script setup lang="ts">
import { PopupViewport, type PopupViewportState } from '../../internal/floating'
import type { PrimitiveProps } from '../../internal/primitive'
import { useMenuRootContext } from './context'

export type MenuViewportProps = PrimitiveProps
export type MenuViewportState = PopupViewportState

withDefaults(defineProps<MenuViewportProps>(), { as: 'div' })
defineSlots<{ default?: (state: MenuViewportState) => unknown }>()
const ctx = useMenuRootContext('Viewport')
const source = {
  open: () => ctx.open.value,
  mounted: () => ctx.mounted.value,
  activeTrigger: () => ctx.triggerEl.value,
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
