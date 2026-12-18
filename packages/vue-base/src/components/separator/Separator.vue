<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'

export type SeparatorOrientation = 'horizontal' | 'vertical'

export interface SeparatorProps extends PrimitiveProps {
  /** The orientation of the separator. */
  orientation?: SeparatorOrientation
}

export interface SeparatorState {
  orientation: SeparatorOrientation
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<SeparatorProps>(), {
  as: 'div',
  orientation: 'horizontal',
})

defineSlots<{ default?: (state: SeparatorState) => unknown }>()

const attrs = useAttrs()
const state = computed<SeparatorState>(() => ({ orientation: props.orientation }))

const rootProps = computed(() =>
  mergeProps(
    { role: 'separator', 'aria-orientation': props.orientation },
    dataAttrs({ orientation: props.orientation }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
