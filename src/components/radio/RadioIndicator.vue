<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { useTransitionStatus } from '../../internal/transition'
import { mergeProps } from '../../utils'
import { useRadioRootContext, type RadioIndicatorState } from './context'

export interface RadioIndicatorProps extends PrimitiveProps {
  /** Whether to keep the indicator in the DOM while the radio is unchecked. */
  keepMounted?: boolean
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<RadioIndicatorProps>(), { as: 'span' })

defineSlots<{ default?: (state: RadioIndicatorState) => unknown }>()

const attrs = useAttrs()
const root = useRadioRootContext('Indicator')
const { forwardRef, element } = useForwardElement()

const visible = computed(() => root.state.value.checked)
const { mounted, transitionStatus, transitionAttrs } = useTransitionStatus(visible, element)
const state = computed<RadioIndicatorState>(() => ({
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
