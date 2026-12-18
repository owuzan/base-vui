<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { useNumberFieldRootContext, type NumberFieldIncrementState } from './context'
import { useNumberFieldButton } from './useNumberFieldButton'

export interface NumberFieldIncrementProps extends PrimitiveProps {
  disabled?: boolean
  /** Set to `false` when rendering something other than a native `<button>`. */
  nativeButton?: boolean
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<NumberFieldIncrementProps>(), {
  as: 'button',
  nativeButton: true,
})

defineSlots<{ default?: (state: NumberFieldIncrementState) => unknown }>()

const attrs = useAttrs()
const ctx = useNumberFieldRootContext('Increment')
const button = useNumberFieldButton({
  part: 'Increment',
  direction: 1,
  disabled: () => props.disabled,
  native: () => props.nativeButton,
})

const buttonProps = computed(() =>
  mergeProps(
    button.props.value,
    ctx.stateAttrs.value,
    { 'data-disabled': button.disabled.value ? '' : undefined },
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="buttonProps">
    <slot v-bind="ctx.state.value" />
  </Primitive>
</template>
