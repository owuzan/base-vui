<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { useTransitionStatus, type TransitionStatus } from '../../internal/transition'
import { dataAttrs, mergeProps } from '../../utils'
import { useListboxItemContext } from './context'

export interface ListboxItemIndicatorProps extends PrimitiveProps {
  /** Whether to keep the element in the DOM (hidden) while the item is not selected. */
  keepMounted?: boolean
}

export interface ListboxItemIndicatorState {
  selected: boolean
  transitionStatus: TransitionStatus
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ListboxItemIndicatorProps>(), { as: 'span' })
defineSlots<{ default?: (state: ListboxItemIndicatorState) => unknown }>()

const attrs = useAttrs()
const item = useListboxItemContext('ItemIndicator')
const { forwardRef, element } = useForwardElement()
const { mounted, transitionAttrs, transitionStatus } = useTransitionStatus(item.selected, element)

const state = computed<ListboxItemIndicatorState>(() => ({
  selected: item.selected.value,
  transitionStatus: transitionStatus.value,
}))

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
  <Primitive
    v-if="props.keepMounted || item.selected.value"
    :ref="forwardRef"
    :as="as"
    :as-child="asChild"
    v-bind="rootProps"
  >
    <slot v-bind="state" />
  </Primitive>
</template>
