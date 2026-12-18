<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { useTransitionStatus, type TransitionStatus } from '../../internal/transition'
import { dataAttrs, mergeProps } from '../../utils'
import { useComboboxItemContext } from './context'

export interface ComboboxItemIndicatorProps extends PrimitiveProps {
  /** Keep the indicator in the DOM while the item is not selected. */
  keepMounted?: boolean
}

export interface ComboboxItemIndicatorState {
  selected: boolean
  transitionStatus: TransitionStatus
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<ComboboxItemIndicatorProps>(), { as: 'span' })
defineSlots<{ default?: (state: ComboboxItemIndicatorState) => unknown }>()

const attrs = useAttrs()
const item = useComboboxItemContext('ItemIndicator')
const { forwardRef, element } = useForwardElement()
const { mounted, transitionStatus, transitionAttrs } = useTransitionStatus(item.selected, element)

const state = computed<ComboboxItemIndicatorState>(() => ({
  selected: item.selected.value,
  transitionStatus: transitionStatus.value,
}))

const rootProps = computed(() =>
  mergeProps(
    { 'aria-hidden': 'true' },
    transitionAttrs.value,
    dataAttrs({ selected: item.selected.value }),
    attrs,
  ),
)
</script>

<template>
  <Primitive
    v-if="mounted || keepMounted"
    :ref="forwardRef"
    :as="as"
    :as-child="asChild"
    v-bind="rootProps"
  >
    <slot v-bind="state" />
  </Primitive>
</template>
