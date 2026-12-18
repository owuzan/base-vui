<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'
import { useRovingFocus } from '../../internal/composite'
import { useDirection } from '../../internal/direction'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { provideToolbarRootContext, toolbarCollection, type ToolbarOrientation } from './context'

export interface ToolbarRootProps extends PrimitiveProps {
  /** Whether arrow-key focus wraps around at the ends. */
  loopFocus?: boolean
  /** Whether all toolbar controls should ignore user interaction. */
  disabled?: boolean
  orientation?: ToolbarOrientation
}

export interface ToolbarRootState {
  disabled: boolean
  orientation: ToolbarOrientation
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<ToolbarRootProps>(), {
  as: 'div',
  loopFocus: true,
  orientation: 'horizontal',
})

defineSlots<{ default?: (state: ToolbarRootState) => unknown }>()

const attrs = useAttrs()
const direction = useDirection()
const collection = toolbarCollection.provideCollection()
const highlightedIndex = ref(-1)
const orientation = computed(() => props.orientation)

const roving = useRovingFocus({
  items: () => collection.elements.value,
  highlightedIndex,
  orientation,
  loop: () => props.loopFocus,
  isDisabled: (el, index) => {
    const data = collection.items.value[index]?.data
    return el.hasAttribute('disabled') || !data || (data.disabled && !data.focusableWhenDisabled)
  },
})

provideToolbarRootContext({
  orientation,
  disabled: computed(() => props.disabled),
  roving,
})

function isTextField(el: EventTarget | null): el is HTMLInputElement | HTMLTextAreaElement {
  return el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement
}

// Text fields keep arrow keys for caret movement and only hand focus over at their edges.
function keepKeyInTextField(event: KeyboardEvent, field: HTMLInputElement | HTMLTextAreaElement) {
  if (event.key === 'Home' || event.key === 'End') return true
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return false
  if (props.orientation === 'vertical') return true
  let start: number | null
  let end: number | null
  try {
    start = field.selectionStart
    end = field.selectionEnd
  } catch {
    return false
  }
  if (start === null || end === null) return false
  if (start !== end) return true
  const backward = (event.key === 'ArrowLeft') !== (direction.value === 'rtl')
  return backward ? start !== 0 : end !== field.value.length
}

function onKeydown(event: KeyboardEvent) {
  const target = event.target as HTMLElement
  if (!collection.elements.value.includes(target)) return
  if (isTextField(target) && keepKeyInTextField(event, target)) return
  roving.onKeydown(event)
}

const state = computed<ToolbarRootState>(() => ({
  disabled: props.disabled,
  orientation: props.orientation,
}))

const rootProps = computed(() =>
  mergeProps(
    { role: 'toolbar', 'aria-orientation': props.orientation, onKeydown },
    dataAttrs({ orientation: props.orientation, disabled: props.disabled }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
