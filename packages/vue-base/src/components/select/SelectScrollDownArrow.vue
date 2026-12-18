<script setup lang="ts">
import { useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import {
  useScrollArrow,
  type SelectScrollArrowProps,
  type SelectScrollArrowState,
} from './useScrollArrow'

export interface SelectScrollDownArrowProps extends PrimitiveProps, SelectScrollArrowProps {}

export type SelectScrollDownArrowState = SelectScrollArrowState

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<SelectScrollDownArrowProps>(), { as: 'div' })
defineSlots<{ default?: (state: SelectScrollDownArrowState) => unknown }>()

const { rendered, state, rootProps, setElement } = useScrollArrow(
  'down',
  props,
  useAttrs(),
  'ScrollDownArrow',
)
</script>

<template>
  <Primitive v-if="rendered" :ref="setElement" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
