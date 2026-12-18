<script setup lang="ts">
import { useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import {
  useScrollArrow,
  type SelectScrollArrowProps,
  type SelectScrollArrowState,
} from './useScrollArrow'

export interface SelectScrollUpArrowProps extends PrimitiveProps, SelectScrollArrowProps {}

export type SelectScrollUpArrowState = SelectScrollArrowState

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<SelectScrollUpArrowProps>(), { as: 'div' })
defineSlots<{ default?: (state: SelectScrollUpArrowState) => unknown }>()

const { rendered, state, rootProps, setElement } = useScrollArrow(
  'up',
  props,
  useAttrs(),
  'ScrollUpArrow',
)
</script>

<template>
  <Primitive v-if="rendered" :ref="setElement" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
