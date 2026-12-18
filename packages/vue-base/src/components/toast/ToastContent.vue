<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { useToastRootContext } from './context'

export type ToastContentProps = PrimitiveProps

export interface ToastContentState {
  expanded: boolean
  behind: boolean
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<ToastContentProps>(), { as: 'div' })
defineSlots<{ default?: (state: ToastContentState) => unknown }>()

const attrs = useAttrs()
const root = useToastRootContext('Content')
const { forwardRef, element } = useForwardElement()

// The root height is often clamped by CSS while collapsed, so content changes are watched here.
let resizeObserver: ResizeObserver | undefined
let mutationObserver: MutationObserver | undefined
onMounted(() => {
  root.recalculateHeight()
  const el = element.value
  if (!el || typeof ResizeObserver !== 'function' || typeof MutationObserver !== 'function') return
  resizeObserver = new ResizeObserver(root.recalculateHeight)
  mutationObserver = new MutationObserver(root.recalculateHeight)
  resizeObserver.observe(el)
  mutationObserver.observe(el, { childList: true, subtree: true, characterData: true })
})
onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  mutationObserver?.disconnect()
})

const state = computed<ToastContentState>(() => ({
  expanded: root.expanded.value,
  behind: root.visibleIndex.value > 0,
}))
const rootProps = computed(() => mergeProps(dataAttrs({ ...state.value }), attrs))
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
