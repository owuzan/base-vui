<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { useToolbarItem, type ToolbarOrientation } from './context'

export type ToolbarLinkProps = PrimitiveProps

export interface ToolbarLinkState {
  orientation: ToolbarOrientation
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<ToolbarLinkProps>(), { as: 'a' })

defineSlots<{ default?: (state: ToolbarLinkState) => unknown }>()

const attrs = useAttrs()
const { forwardRef, element } = useForwardElement()
const item = useToolbarItem('Link', element, () => ({
  disabled: false,
  focusableWhenDisabled: true,
}))

const state = computed<ToolbarLinkState>(() => ({ orientation: item.root.orientation.value }))

const rootProps = computed(() =>
  mergeProps(
    { tabindex: item.tabindex.value, onFocus: item.onFocus },
    dataAttrs({ orientation: item.root.orientation.value }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="props.as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
