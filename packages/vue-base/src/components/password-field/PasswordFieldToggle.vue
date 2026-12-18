<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useButton } from '../../internal/button'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, getActiveElement, mergeProps } from '../../utils'
import {
  providePasswordFieldToggleContext,
  usePasswordFieldRootContext,
  type PasswordFieldToggleState,
} from './context'

export interface PasswordFieldToggleProps extends PrimitiveProps {
  /** Whether the toggle should ignore user interaction. Root `disabled` also disables the input. */
  disabled?: boolean
  /** Set to `false` when rendering something other than a native `<button>`. */
  nativeButton?: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<PasswordFieldToggleProps>(), {
  as: 'button',
  disabled: false,
  nativeButton: true,
})
defineSlots<{ default?: (state: PasswordFieldToggleState) => unknown }>()

const attrs = useAttrs()
const root = usePasswordFieldRootContext('Toggle')

const disabled = computed(() => root.state.value.disabled || props.disabled)
providePasswordFieldToggleContext(disabled)

const buttonProps = useButton({ disabled, native: () => props.nativeButton })

const state = computed<PasswordFieldToggleState>(() => ({
  revealed: root.state.value.revealed,
  disabled: disabled.value,
}))

// A pointer press keeps focus (and the caret) on a focused input so the user can keep typing.
function onMousedown(event: MouseEvent) {
  const input = root.inputEl.value
  if (event.button !== 0 || !input) return
  if (getActiveElement(input.ownerDocument) === input) event.preventDefault()
}

function onClick(event: MouseEvent) {
  root.requestRevealed('none', event, event.currentTarget as Element)
}

const toggleProps = computed(() =>
  mergeProps(
    buttonProps.value,
    {
      'aria-pressed': state.value.revealed,
      'aria-controls': root.inputId.value,
      onMousedown,
      onClick,
    },
    dataAttrs({ revealed: state.value.revealed, disabled: disabled.value }),
    attrs,
    props.nativeButton ? { type: 'button' } : {},
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="toggleProps">
    <slot v-bind="state" />
  </Primitive>
</template>
