<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { useTransitionStatus, type TransitionStatus } from '../../internal/transition'
import { dataAttrs, mergeProps } from '../../utils'
import { useSelectItemContext } from './context'

export interface SelectItemIndicatorProps extends PrimitiveProps {
  /** Whether to keep the indicator in the DOM (hidden) while the item is not selected. */
  keepMounted?: boolean
}

export interface SelectItemIndicatorState {
  selected: boolean
  transitionStatus: TransitionStatus
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<SelectItemIndicatorProps>(), { as: 'span' })
defineSlots<{ default?: (state: SelectItemIndicatorState) => unknown }>()

const attrs = useAttrs()
const item = useSelectItemContext('ItemIndicator')
const { forwardRef, element } = useForwardElement()
const { mounted, transitionAttrs, transitionStatus } = useTransitionStatus(item.selected, element)

const rendered = computed(() => mounted.value || props.keepMounted)
const rootProps = computed(() =>
  mergeProps(
    { 'aria-hidden': 'true', hidden: !mounted.value || undefined },
    dataAttrs({ selected: item.selected.value }),
    transitionAttrs.value,
    attrs,
  ),
)
</script>

<template>
  <Primitive v-if="rendered" :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot :selected="item.selected.value" :transition-status="transitionStatus" />
  </Primitive>
</template>
