<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'

export interface MenuSeparatorProps extends PrimitiveProps {
  orientation?: 'horizontal' | 'vertical'
}

export interface MenuSeparatorState {
  orientation: 'horizontal' | 'vertical'
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<MenuSeparatorProps>(), {
  as: 'div',
  orientation: 'horizontal',
})
defineSlots<{ default?: (state: MenuSeparatorState) => unknown }>()

const attrs = useAttrs()
const rootProps = computed(() =>
  mergeProps(
    {
      role: 'separator',
      'aria-orientation': props.orientation,
      'data-orientation': props.orientation,
    },
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot :orientation="orientation" />
  </Primitive>
</template>
