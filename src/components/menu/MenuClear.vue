<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useButton } from '../../internal/button'
import { missingContextError } from '../../internal/context'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, focusElement, mergeProps } from '../../utils'
import { useMenuRootContext } from './context'

export interface MenuClearProps extends PrimitiveProps {
  /** Whether the component should ignore user interaction. */
  disabled?: boolean
  /** Set to `false` when rendering something other than a native `<button>`. */
  nativeButton?: boolean
}

export interface MenuClearState {
  disabled: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<MenuClearProps>(), { as: 'button', nativeButton: true })
defineSlots<{ default?: (state: MenuClearState) => unknown }>()

const attrs = useAttrs()
const ctx = useMenuRootContext('Clear')
const filter = ctx.filter
if (!filter) throw missingContextError('Menu', 'Clear', 'FilterProvider')

const hasText = computed(() => filter!.query.value !== '')
const buttonProps = useButton({
  disabled: () => props.disabled,
  native: () => props.nativeButton,
})

function onClick(event: MouseEvent) {
  if (props.disabled) return
  filter!.setQuery('', 'clear-press', event)
  focusElement(ctx.inputEl.value)
}

const rootProps = computed(() =>
  mergeProps(
    buttonProps.value,
    { tabindex: -1, onClick },
    dataAttrs({ disabled: props.disabled }),
    attrs,
  ),
)
</script>

<template>
  <Primitive v-if="hasText" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot :disabled="disabled" />
  </Primitive>
</template>
