<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { useTransitionStatus } from '../../internal/transition'
import { mergeProps } from '../../utils'
import { useCheckboxRootContext, type CheckboxIndicatorState } from './context'

export interface CheckboxIndicatorProps extends PrimitiveProps {
  /** Whether to keep the indicator in the DOM while the checkbox is unchecked. */
  keepMounted?: boolean
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<CheckboxIndicatorProps>(), { as: 'span' })

defineSlots<{ default?: (state: CheckboxIndicatorState) => unknown }>()

const attrs = useAttrs()
const root = useCheckboxRootContext('Indicator')
const { forwardRef, element } = useForwardElement()

const visible = computed(() => root.state.value.checked || root.state.value.indeterminate)
const { mounted, transitionStatus, transitionAttrs } = useTransitionStatus(visible, element)
const state = computed<CheckboxIndicatorState>(() => ({
  ...root.state.value,
  transitionStatus: transitionStatus.value,
}))

const indicatorProps = computed(() =>
  mergeProps(root.stateAttrs.value, transitionAttrs.value, attrs),
)
</script>

<template>
  <Primitive
    v-if="mounted || props.keepMounted"
    :ref="forwardRef"
    :as="as"
    :as-child="asChild"
    v-bind="indicatorProps"
  >
    <slot v-bind="state" />
  </Primitive>
</template>
