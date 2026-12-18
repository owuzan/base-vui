<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useButton } from '../../internal/button'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs } from '../../utils/dataAttrs'
import { mergeProps } from '../../utils/mergeProps'

export interface ButtonProps extends PrimitiveProps {
  /** Whether the button should ignore user interaction. */
  disabled?: boolean
  /** Whether the button stays focusable when disabled. */
  focusableWhenDisabled?: boolean
  /** Set to `false` when rendering something other than a native `<button>` via `as`/`asChild`. */
  nativeButton?: boolean
}

export interface ButtonState {
  disabled: boolean
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<ButtonProps>(), {
  as: 'button',
  nativeButton: true,
})

defineSlots<{ default?: (state: ButtonState) => unknown }>()

const attrs = useAttrs()
const state = computed<ButtonState>(() => ({ disabled: props.disabled }))

const buttonProps = useButton({
  disabled: () => props.disabled,
  focusableWhenDisabled: () => props.focusableWhenDisabled,
  native: () => props.nativeButton,
})

const rootProps = computed(() =>
  mergeProps(buttonProps.value, dataAttrs({ disabled: props.disabled }), attrs),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
