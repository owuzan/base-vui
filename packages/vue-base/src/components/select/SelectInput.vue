<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'
import { missingContextError } from '../../internal/context'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, focusElement, mergeProps, useId } from '../../utils'
import { useSelectRootContext } from './context'

export interface SelectInputProps extends PrimitiveProps {
  id?: string
  disabled?: boolean
}

export interface SelectInputState {
  /** Whether the input shows its focus ring (cleared while keyboard navigation highlights an item). */
  highlighted: boolean
}

// The query is UI state, not a form value: a `form` naming no element keeps it out of any form.
const NO_FORM_ID = 'vue-base-select-input-no-form'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<SelectInputProps>(), { as: 'input' })
defineSlots<{ default?: (state: SelectInputState) => unknown }>()

const attrs = useAttrs()
const ctx = useSelectRootContext('Input')
const filter = ctx.filter
if (!filter) throw missingContextError('Select', 'Input', 'FilterProvider')
const { forwardRef } = useForwardElement(filter.inputEl)
const id = useId(() => props.id, 'select-input')
const composing = ref<string | null>(null)

const activeItemId = computed(() => {
  const item = ctx.collection.elements.value[ctx.highlightedIndex.value]
  return item && !item.hidden ? item.id || undefined : undefined
})

function commit(event: Event) {
  if (!ctx.open.value) return
  const value = (event.target as HTMLInputElement).value
  filter!.setQuery(value, value === '' ? 'input-clear' : 'input-change', event)
}

const state = computed<SelectInputState>(() => ({
  highlighted:
    filter.inputFocusVisible.value && (!filter.keyboardModality.value || !activeItemId.value),
}))

const rootProps = computed(() =>
  mergeProps(
    {
      id: id.value,
      type: 'text',
      role: 'searchbox',
      inputmode: 'search',
      autocomplete: 'off',
      spellcheck: 'false',
      autocorrect: 'off',
      autocapitalize: 'none',
      disabled: ctx.disabled.value || props.disabled || undefined,
      'aria-activedescendant': activeItemId.value,
      'aria-controls': ctx.listEl.value ? ctx.listId.value : undefined,
      value: composing.value ?? filter.inputValue.value,
      onCompositionstart: (event: CompositionEvent) => {
        composing.value = (event.target as HTMLInputElement).value
      },
      onCompositionend: (event: CompositionEvent) => {
        composing.value = null
        commit(event)
      },
      onInput: (event: InputEvent) => {
        if (composing.value !== null) {
          composing.value = (event.target as HTMLInputElement).value
          return
        }
        commit(event)
      },
      onKeydown: filter.onKeydown,
      onPointerdown: () => (filter.keyboardModality.value = false),
      onMouseenter: (event: MouseEvent) => {
        filter.keyboardModality.value = false
        if (ctx.open.value)
          focusElement(event.currentTarget as HTMLElement, { preventScroll: true })
      },
      onFocus: (event: FocusEvent) => {
        filter.inputFocusVisible.value = true
        if (filter.autoHighlight.value === 'always') return
        const from = event.relatedTarget as HTMLElement | null
        if (from && ctx.collection.elements.value.includes(from)) ctx.highlight(-1, 'none')
      },
      onBlur: () => (filter.inputFocusVisible.value = false),
    },
    dataAttrs({ highlighted: state.value.highlighted }),
    attrs,
    { name: 'search', form: NO_FORM_ID },
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
