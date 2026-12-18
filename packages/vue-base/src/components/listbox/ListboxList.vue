<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { contains, dataAttrs, getActiveElement, mergeProps } from '../../utils'
import { useListboxRootContext, type ListboxOrientation } from './context'

export type ListboxListProps = PrimitiveProps

export interface ListboxListState {
  disabled: boolean
  orientation: ListboxOrientation
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<ListboxListProps>(), { as: 'div' })
defineSlots<{ default?: (state: ListboxListState) => unknown }>()

const attrs = useAttrs()
const ctx = useListboxRootContext('List')
const { forwardRef } = useForwardElement(ctx.listEl)

function onKeydownCapture(event: KeyboardEvent) {
  // Space that continues a search must not press the focused item.
  if (!ctx.disabled.value && event.key === ' ' && ctx.isTypeaheadKey(event)) {
    event.preventDefault()
  }
}

function onFocusin(event: FocusEvent) {
  if (event.target === event.currentTarget) ctx.focusList()
  // Focus that moves to another item ends the search, unless the search moved it there.
  if (!ctx.isTypeaheadMatching()) ctx.endTypeahead()
}

function onFocusout(event: FocusEvent) {
  const list = event.currentTarget as HTMLElement
  if (contains(list, event.relatedTarget as Node | null)) return
  ctx.pointerPressed.value = false
  ctx.endTypeahead()
  ctx.leaveList(
    {
      unhighlight: event.target === list,
      resetTabStop: !contains(list, getActiveElement(list.ownerDocument)),
    },
    event,
  )
}

const setPointerPressed = (pressed: boolean) => () => (ctx.pointerPressed.value = pressed)

const state = computed<ListboxListState>(() => ({
  disabled: ctx.disabled.value,
  orientation: ctx.orientation.value,
}))

const rootProps = computed(() =>
  mergeProps(
    {
      id: `${ctx.id.value}-list`,
      role: 'listbox',
      'aria-labelledby': ctx.labelId.value,
      'aria-multiselectable': ctx.multiple.value !== false ? 'true' : undefined,
      'aria-disabled': ctx.disabled.value ? 'true' : undefined,
      'aria-orientation': ctx.orientation.value,
      // Browsers can make a scrollable list a tab stop, so this stays explicit.
      tabindex: -1,
      onKeydownCapture,
      onFocusin,
      onFocusout,
      onClick: () => ctx.endTypeahead(),
      onPointerdown: setPointerPressed(true),
      onPointerup: setPointerPressed(false),
      onPointercancel: setPointerPressed(false),
    },
    dataAttrs({ orientation: ctx.orientation.value, disabled: ctx.disabled.value }),
    attrs,
    { onKeydown: ctx.onListKeydown },
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
