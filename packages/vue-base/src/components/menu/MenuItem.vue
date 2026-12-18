<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { useMenuRootContext } from './context'
import { useMenuItem } from './useMenuItem'

export interface MenuItemProps extends PrimitiveProps {
  /** Text used for typeahead when the item's text content is not suitable. */
  label?: string
  /** Whether the component should ignore user interaction. */
  disabled?: boolean
  /** Whether clicking the item closes the menu. */
  closeOnClick?: boolean
  /** Set to `true` when rendering a native `<button>`. */
  nativeButton?: boolean
}

export interface MenuItemState {
  highlighted: boolean
  disabled: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<MenuItemProps>(), {
  as: 'div',
  closeOnClick: true,
  nativeButton: false,
})
defineSlots<{ default?: (state: MenuItemState) => unknown }>()

const attrs = useAttrs()
const menu = useMenuRootContext('Item')
const { forwardRef, element } = useForwardElement()
const { highlighted, itemProps } = useMenuItem({
  menu,
  element,
  disabled: () => props.disabled,
  label: () => props.label,
  closeOnClick: () => props.closeOnClick,
  native: () => props.nativeButton,
})

const state = computed<MenuItemState>(() => ({
  highlighted: highlighted.value,
  disabled: props.disabled,
}))

const rootProps = computed(() =>
  mergeProps(
    itemProps.value,
    dataAttrs({ highlighted: highlighted.value, disabled: props.disabled }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
