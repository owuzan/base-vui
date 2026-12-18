<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { useMenuRootContext } from './context'
import { useMenuItem } from './useMenuItem'

export interface MenuLinkItemProps extends PrimitiveProps {
  /** Text used for typeahead when the item's text content is not suitable. */
  label?: string
  /** Whether clicking the link closes the menu. */
  closeOnClick?: boolean
}

export interface MenuLinkItemState {
  highlighted: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<MenuLinkItemProps>(), {
  as: 'a',
  closeOnClick: false,
})
defineSlots<{ default?: (state: MenuLinkItemState) => unknown }>()

const attrs = useAttrs()
const menu = useMenuRootContext('LinkItem')
const { forwardRef, element } = useForwardElement()
const { highlighted, itemProps } = useMenuItem({
  menu,
  element,
  disabled: () => false,
  label: () => props.label,
  closeOnClick: () => props.closeOnClick,
  native: () => null,
})

const rootProps = computed(() =>
  mergeProps(itemProps.value, dataAttrs({ highlighted: highlighted.value }), attrs),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot :highlighted="highlighted" />
  </Primitive>
</template>
