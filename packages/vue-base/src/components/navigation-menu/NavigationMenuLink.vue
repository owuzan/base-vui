<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { useNavigationMenuRootContext } from './context'
import { useListItem } from './useListItem'

export interface NavigationMenuLinkProps extends PrimitiveProps {
  /** Whether the link points to the current page (sets `aria-current="page"`). */
  active?: boolean
  /** Whether clicking the link closes the navigation menu (and its parent menus). */
  closeOnClick?: boolean
}

export interface NavigationMenuLinkState {
  active: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<NavigationMenuLinkProps>(), { as: 'a' })
defineSlots<{ default?: (state: NavigationMenuLinkState) => unknown }>()

const attrs = useAttrs()
const root = useNavigationMenuRootContext('Link')
const { forwardRef, element } = useForwardElement()
const listItem = useListItem(element)

const linkProps = computed(() =>
  mergeProps(
    {
      'aria-current': props.active ? 'page' : undefined,
      onFocus: listItem.onFocus,
      onClick: (event: MouseEvent) => {
        if (props.closeOnClick) root.closeTree({ reason: 'link-press', event })
      },
    },
    dataAttrs({ active: props.active }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="linkProps">
    <slot :active="active" />
  </Primitive>
</template>
