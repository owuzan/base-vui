<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { useNavigationMenuItemContext } from './context'

export type NavigationMenuIconProps = PrimitiveProps

export interface NavigationMenuIconState {
  open: boolean
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<NavigationMenuIconProps>(), { as: 'span' })
defineSlots<{ default?: (state: NavigationMenuIconState) => unknown }>()

const attrs = useAttrs()
const item = useNavigationMenuItemContext('Icon')
const iconProps = computed(() =>
  mergeProps({ 'aria-hidden': 'true' }, dataAttrs({ popupOpen: item.open.value }), attrs),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="iconProps">
    <slot :open="item.open.value">▼</slot>
  </Primitive>
</template>
