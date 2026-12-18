<script setup lang="ts">
import { computed, onScopeDispose, useAttrs } from 'vue'
import { useButton } from '../../internal/button'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { useTransitionStatus, type TransitionStatus } from '../../internal/transition'
import { dataAttrs, mergeProps } from '../../utils'
import { useComboboxRootContext } from './context'

export interface ComboboxClearProps extends PrimitiveProps {
  disabled?: boolean
  /** Keep the button in the DOM while there is nothing to clear. */
  keepMounted?: boolean
  /** Set to `false` when rendering something other than a native `<button>`. */
  nativeButton?: boolean
}

export interface ComboboxClearState {
  open: boolean
  disabled: boolean
  visible: boolean
  transitionStatus: TransitionStatus
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ComboboxClearProps>(), {
  as: 'button',
  nativeButton: true,
})
defineSlots<{ default?: (state: ComboboxClearState) => unknown }>()

const attrs = useAttrs()
const ctx = useComboboxRootContext('Clear')
const { forwardRef, element } = useForwardElement(ctx.clearEl)
onScopeDispose(() => {
  if (ctx.clearEl.value === element.value) ctx.clearEl.value = null
})

const visible = computed(() => ctx.hasValue.value || ctx.inputValue.value !== '')
const { mounted, transitionStatus, transitionAttrs } = useTransitionStatus(visible, element)
const disabled = computed(() => ctx.disabled.value || props.disabled || ctx.readOnly.value)
const buttonProps = useButton({ disabled, native: () => props.nativeButton, tabIndex: -1 })

const state = computed<ComboboxClearState>(() => ({
  open: ctx.open.value,
  disabled: disabled.value,
  visible: visible.value,
  transitionStatus: transitionStatus.value,
}))

const rootProps = computed(() =>
  mergeProps(
    buttonProps.value,
    {
      'aria-controls': ctx.inputEl.value?.id || undefined,
      onMousedown: (event: MouseEvent) => event.preventDefault(),
      onClick: (event: MouseEvent) => ctx.clear(event),
    },
    transitionAttrs.value,
    dataAttrs({ popupOpen: ctx.open.value, disabled: disabled.value, visible: visible.value }),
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
