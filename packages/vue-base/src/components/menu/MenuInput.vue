<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'
import { missingContextError } from '../../internal/context'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { useMenuRootContext } from './context'

export type MenuInputProps = PrimitiveProps

export interface MenuInputState {
  /** Whether the input shows its focus ring; cleared when keyboard navigation highlights an item. */
  highlighted: boolean
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<MenuInputProps>(), { as: 'input' })

const attrs = useAttrs()
const ctx = useMenuRootContext('Input')
const filter = ctx.filter
if (!filter) throw missingContextError('Menu', 'Input', 'FilterProvider')
const { forwardRef } = useForwardElement(ctx.inputEl)

const focused = ref(false)
const navigated = ref(false)

const activeItem = computed(() => {
  const index = ctx.highlightedIndex.value
  return index >= 0 ? ctx.collection.value?.elements.value[index] : undefined
})

function onInput(event: Event) {
  const input = event.target as HTMLInputElement
  const value = input.value
  navigated.value = false
  if (!filter!.setQuery(value, value === '' ? 'input-clear' : 'input-change', event)) {
    input.value = filter!.query.value
  }
}

function move(step: 1 | -1, event: KeyboardEvent) {
  const roving = ctx.roving
  const current = ctx.highlightedIndex.value
  const wrap = !!filter!.autoHighlight.value
  const next =
    current < 0
      ? step === 1
        ? roving.first()
        : roving.last()
      : roving.findIndex(current, step, wrap)
  ctx.setHighlightCause('keyboard', event)
  if (next < 0) ctx.highlightedIndex.value = -1
  else {
    roving.highlight(next, { focus: false })
    // Focus stays in the input, so the browser does not scroll the highlighted item into view.
    ctx.collection.value?.elements.value[next]?.scrollIntoView?.({ block: 'nearest' })
  }
  navigated.value = next >= 0
}

function onKeydown(event: KeyboardEvent) {
  if (event.isComposing) return
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    move(event.key === 'ArrowDown' ? 1 : -1, event)
  } else if (event.key === 'Enter') {
    const item = activeItem.value
    if (!item) return
    event.preventDefault()
    item.click()
  }
}

const state = computed<MenuInputState>(() => ({
  highlighted: focused.value && !navigated.value,
}))

const rootProps = computed(() =>
  mergeProps(
    {
      value: filter!.query.value,
      role: 'searchbox',
      autocomplete: 'off',
      spellcheck: 'false',
      'aria-controls': ctx.listId.value,
      'aria-activedescendant': activeItem.value?.id || undefined,
      onInput,
      onKeydown,
      onFocus: () => {
        focused.value = true
        navigated.value = false
      },
      onBlur: () => (focused.value = false),
    },
    dataAttrs({ highlighted: state.value.highlighted }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps" />
</template>
