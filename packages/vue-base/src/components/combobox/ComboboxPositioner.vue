<script setup lang="ts">
import { computed, onScopeDispose, useAttrs, watch } from 'vue'
import { useFloatingPositioner, type FloatingPositionerProps } from '../../internal/floating'
import { Primitive } from '../../internal/primitive'
import { provideComboboxPositionerContext, useComboboxRootContext } from './context'

export type ComboboxPositionerProps = FloatingPositionerProps

export interface ComboboxPositionerState {
  open: boolean
  side: string
  align: string
  anchorHidden: boolean
  empty: boolean
  instant: 'click' | 'dismiss' | undefined
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ComboboxPositionerProps>(), {
  as: 'div',
  side: 'bottom',
  align: 'center',
  anchor: undefined,
  collisionAvoidance: undefined,
})
defineSlots<{ default?: (state: ComboboxPositionerState) => unknown }>()

const ctx = useComboboxRootContext('Positioner')
const { forwardRef, positioner, context, rootProps } = useFloatingPositioner({
  props,
  attrs: useAttrs(),
  open: () => ctx.open.value,
  mounted: () => ctx.mounted.value,
  anchor: () => ctx.anchorEl.value,
  positionerEl: ctx.positionerEl,
  state: () => ({ empty: ctx.listEmpty.value, instant: ctx.instant.value }),
})
provideComboboxPositionerContext(context)

watch(
  () => (ctx.mounted.value ? positioner.side.value : null),
  (side) => (ctx.popupSide.value = side),
  { immediate: true },
)
onScopeDispose(() => (ctx.popupSide.value = null))

const state = computed<ComboboxPositionerState>(() => ({
  open: ctx.open.value,
  side: positioner.side.value,
  align: positioner.align.value,
  anchorHidden: positioner.anchorHidden.value,
  empty: ctx.listEmpty.value,
  instant: ctx.instant.value,
}))
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
