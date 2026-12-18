<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useButton } from '../../internal/button'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { useComboboxChipContext, useComboboxRootContext } from './context'

export interface ComboboxChipRemoveProps extends PrimitiveProps {
  /** Set to `false` when rendering something other than a native `<button>`. */
  nativeButton?: boolean
}

export interface ComboboxChipRemoveState {
  disabled: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ComboboxChipRemoveProps>(), {
  as: 'button',
  nativeButton: true,
})
defineSlots<{ default?: (state: ComboboxChipRemoveState) => unknown }>()

const attrs = useAttrs()
const ctx = useComboboxRootContext('ChipRemove')
const chip = useComboboxChipContext('ChipRemove')
const disabled = computed(() => chip.disabled.value || ctx.readOnly.value)
const buttonProps = useButton({ disabled, native: () => props.nativeButton, tabIndex: -1 })

function onClick(event: MouseEvent) {
  ctx.removeValue(ctx.selectedValues.value[chip.index.value], 'chip-remove-press', event)
  ctx.focusInput()
}

const rootProps = computed(() =>
  mergeProps(
    buttonProps.value,
    { onMousedown: (event: MouseEvent) => event.preventDefault(), onClick },
    dataAttrs({ disabled: disabled.value }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot :disabled="disabled" />
  </Primitive>
</template>
