<script setup lang="ts">
import { computed, nextTick, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { chipCollection, provideComboboxChipContext, useComboboxRootContext } from './context'

export interface ComboboxChipProps extends PrimitiveProps {
  disabled?: boolean
}

export interface ComboboxChipState {
  disabled: boolean
  readOnly: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ComboboxChipProps>(), { as: 'div' })
defineSlots<{ default?: (state: ComboboxChipState) => unknown }>()

const attrs = useAttrs()
const ctx = useComboboxRootContext('Chip')
const { forwardRef, element } = useForwardElement()
const { index } = chipCollection.useCollectionItem(element, () => undefined)
const disabled = computed(() => ctx.disabled.value || props.disabled)
provideComboboxChipContext({ index, disabled })

function focusChip(target: number) {
  const chips = ctx.chips.elements.value
  if (target >= 0 && target < chips.length) chips[target].focus()
  else ctx.focusInput()
}

function onKeydown(event: KeyboardEvent) {
  const i = index.value
  switch (event.key) {
    case 'ArrowLeft':
      event.preventDefault()
      if (i > 0) focusChip(i - 1)
      break
    case 'ArrowRight':
      event.preventDefault()
      focusChip(i + 1)
      break
    case 'Backspace':
    case 'Delete': {
      event.preventDefault()
      if (disabled.value || ctx.readOnly.value) return
      const value = ctx.selectedValues.value[i]
      const count = ctx.chips.elements.value.length
      ctx.removeValue(value, 'chip-remove-press', event)
      const target = event.key === 'Backspace' && i > 0 ? i - 1 : i < count - 1 ? i : -1
      nextTick(() => focusChip(target))
      break
    }
    default:
      if (event.key.length === 1 || event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        ctx.focusInput()
      }
  }
}

const rootProps = computed(() =>
  mergeProps(
    { tabindex: -1, onKeydown },
    dataAttrs({ disabled: disabled.value, readonly: ctx.readOnly.value }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="{ disabled, readOnly: ctx.readOnly.value }" />
  </Primitive>
</template>
