<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { useTransitionStatus } from '../../internal/transition'
import { dataAttrs, mergeProps } from '../../utils'
import {
  useOptionalPasswordFieldToggleContext,
  usePasswordFieldRootContext,
  type PasswordFieldToggleIndicatorState,
} from './context'

export interface PasswordFieldToggleIndicatorProps extends PrimitiveProps {
  /**
   * The password state the indicator renders in: `'on'` while revealed, `'off'` while hidden.
   * When omitted, the indicator always renders.
   */
  match?: 'on' | 'off'
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<PasswordFieldToggleIndicatorProps>(), {
  as: 'span',
  match: undefined,
})
defineSlots<{ default?: (state: PasswordFieldToggleIndicatorState) => unknown }>()

const attrs = useAttrs()
const root = usePasswordFieldRootContext('ToggleIndicator')
const toggleDisabled = useOptionalPasswordFieldToggleContext()
const { forwardRef, element } = useForwardElement()

const disabled = computed(() => toggleDisabled?.value ?? root.state.value.disabled)
const rendered = computed(
  () => props.match === undefined || (props.match === 'on') === root.state.value.revealed,
)
const { mounted, transitionStatus, transitionAttrs } = useTransitionStatus(rendered, element)

const state = computed<PasswordFieldToggleIndicatorState>(() => ({
  revealed: root.state.value.revealed,
  disabled: disabled.value,
  transitionStatus: transitionStatus.value,
}))

const indicatorProps = computed(() =>
  mergeProps(
    { 'aria-hidden': 'true' },
    dataAttrs({ revealed: state.value.revealed, disabled: disabled.value }),
    transitionAttrs.value,
    attrs,
  ),
)
</script>

<template>
  <Primitive v-if="mounted" :ref="forwardRef" :as="as" :as-child="asChild" v-bind="indicatorProps">
    <slot v-bind="state" />
  </Primitive>
</template>
