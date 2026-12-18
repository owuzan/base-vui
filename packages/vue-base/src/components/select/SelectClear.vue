<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useButton } from '../../internal/button'
import { missingContextError } from '../../internal/context'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, focusElement, mergeProps } from '../../utils'
import { useSelectRootContext } from './context'

export interface SelectClearProps extends PrimitiveProps {
  disabled?: boolean
  /** Set to `false` when rendering something other than a native `<button>`. */
  nativeButton?: boolean
}

export interface SelectClearState {
  disabled: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<SelectClearProps>(), { as: 'button', nativeButton: true })
defineSlots<{ default?: (state: SelectClearState) => unknown }>()

const attrs = useAttrs()
const ctx = useSelectRootContext('Clear')
const filter = ctx.filter
if (!filter) throw missingContextError('Select', 'Clear', 'FilterProvider')

const disabled = computed(() => ctx.disabled.value || props.disabled)
const visible = computed(() => filter.inputValue.value !== '')
const buttonProps = useButton({ disabled, native: () => props.nativeButton, tabIndex: -1 })
const state = computed<SelectClearState>(() => ({ disabled: disabled.value }))

const rootProps = computed(() =>
  mergeProps(
    buttonProps.value,
    {
      'aria-hidden': 'true',
      onMousedown: (event: MouseEvent) => event.preventDefault(),
      onClick: (event: MouseEvent) => {
        filter.setQuery('', 'clear-press', event)
        focusElement(filter.inputEl.value, { preventScroll: true })
      },
    },
    dataAttrs({ disabled: disabled.value }),
    attrs,
  ),
)
</script>

<template>
  <Primitive v-if="visible" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
