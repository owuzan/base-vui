<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'
import { useButton } from '../../internal/button'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { useToastRootContext } from './context'

export interface ToastCloseProps extends PrimitiveProps {
  disabled?: boolean
  /** Set to `false` when rendering something other than a native `<button>`. */
  nativeButton?: boolean
}

export interface ToastCloseState {
  type: string | undefined
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ToastCloseProps>(), { as: 'button', nativeButton: true })
defineSlots<{ default?: (state: ToastCloseState) => unknown }>()

const attrs = useAttrs()
const root = useToastRootContext('Close')

const buttonProps = useButton({
  disabled: () => props.disabled,
  native: () => props.nativeButton,
})
const state = computed<ToastCloseState>(() => ({ type: root.toast().type }))
const hasFocus = ref(false)

const rootProps = computed(() =>
  mergeProps(
    buttonProps.value,
    {
      // Hidden from assistive tech while the stack is collapsed, unless it holds focus.
      'aria-hidden': !root.expanded.value && !hasFocus.value ? 'true' : undefined,
      onClick: () => root.close(),
      onFocus: () => (hasFocus.value = true),
      onBlur: () => (hasFocus.value = false),
    },
    dataAttrs({ ...state.value }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps"><slot v-bind="state" /></Primitive>
</template>
