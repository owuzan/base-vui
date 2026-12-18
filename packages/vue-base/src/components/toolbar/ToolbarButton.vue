<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useButton } from '../../internal/button'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { useToolbarDisabled, useToolbarItem, type ToolbarOrientation } from './context'

export interface ToolbarButtonProps extends PrimitiveProps {
  disabled?: boolean
  /** Whether the button stays focusable (and reachable with arrow keys) when disabled. */
  focusableWhenDisabled?: boolean
  /** Set to `false` when rendering something other than a native `<button>`. */
  nativeButton?: boolean
}

export interface ToolbarButtonState {
  disabled: boolean
  focusable: boolean
  orientation: ToolbarOrientation
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<ToolbarButtonProps>(), {
  as: 'button',
  focusableWhenDisabled: true,
  nativeButton: true,
})

defineSlots<{ default?: (state: ToolbarButtonState) => unknown }>()

const attrs = useAttrs()
const { forwardRef, element } = useForwardElement()
const disabled = useToolbarDisabled('Button', () => props.disabled)
const item = useToolbarItem('Button', element, () => ({
  disabled: disabled.value,
  focusableWhenDisabled: props.focusableWhenDisabled,
}))

const buttonProps = useButton({
  disabled,
  focusableWhenDisabled: () => props.focusableWhenDisabled,
  native: () => props.nativeButton,
  tabIndex: item.tabindex,
})

const state = computed<ToolbarButtonState>(() => ({
  disabled: disabled.value,
  focusable: props.focusableWhenDisabled,
  orientation: item.root.orientation.value,
}))

const rootProps = computed(() =>
  mergeProps(
    buttonProps.value,
    { onFocus: item.onFocus },
    dataAttrs({
      orientation: item.root.orientation.value,
      disabled: disabled.value,
      focusable: props.focusableWhenDisabled,
    }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
