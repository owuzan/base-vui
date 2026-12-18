<script setup lang="ts">
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { useItemIndicator, type MenuItemIndicatorState } from './useItemIndicator'

export interface MenuCheckboxItemIndicatorProps extends PrimitiveProps {
  /** Whether to keep the indicator in the DOM while the item is not checked. */
  keepMounted?: boolean
}

export type MenuCheckboxItemIndicatorState = MenuItemIndicatorState

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<MenuCheckboxItemIndicatorProps>(), { as: 'span' })
defineSlots<{ default?: (state: MenuCheckboxItemIndicatorState) => unknown }>()

const { forwardRef, visible, state, rootProps } = useItemIndicator(
  'CheckboxItemIndicator',
  'CheckboxItem',
  () => props.keepMounted,
)
</script>

<template>
  <Primitive v-if="visible" :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
