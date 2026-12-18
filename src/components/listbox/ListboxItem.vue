<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { platform } from '../../internal/platform'
import { contains, dataAttrs, mergeProps } from '../../utils'
import { listboxCollection, provideListboxItemContext, useListboxRootContext } from './context'
import { isMacToggleKey } from './keyCommand'

export interface ListboxItemProps extends PrimitiveProps {
  /** A unique value that identifies this item. Keep it stable across renders. */
  value: unknown
  /** Text used for typeahead. Defaults to the item text content. */
  label?: string
  /** Whether the component should ignore user interaction. */
  disabled?: boolean
  /** Set to `true` when rendering a native `<button>` (via `as` / `asChild`). */
  nativeButton?: boolean
}

export interface ListboxItemState {
  disabled: boolean
  selected: boolean
  highlighted: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ListboxItemProps>(), {
  as: 'div',
  label: undefined,
  disabled: false,
  nativeButton: false,
})
defineSlots<{ default?: (state: ListboxItemState) => unknown }>()

const attrs = useAttrs()
const ctx = useListboxRootContext('Item')
const { forwardRef, element } = useForwardElement()

const { index } = listboxCollection.useCollectionItem(element, () => ({
  value: props.value,
  disabled: props.disabled,
  label: props.label,
}))

const disabled = computed(() => ctx.disabled.value || props.disabled)
const selected = computed(() => ctx.isSelected(props.value))
const highlighted = computed(() => index.value !== -1 && ctx.highlightedIndex.value === index.value)
const active = computed(() => index.value !== -1 && ctx.activeIndex.value === index.value)

provideListboxItemContext({ selected })

onMounted(() => ctx.itemMounted(element.value ?? undefined, props.value))
onBeforeUnmount(() => ctx.itemUnmounting(element.value ?? null, props.value))

// Space presses the item on release; a repeat of a held key presses it only once.
let spacePressed = false

function press(event: MouseEvent | KeyboardEvent, modifiers = event) {
  ctx.pressItem(
    index.value,
    { shiftKey: modifiers.shiftKey, ctrlKey: modifiers.ctrlKey || modifiers.metaKey },
    event,
  )
}

function onKeydown(event: KeyboardEvent) {
  if (event.target !== event.currentTarget || ctx.disabled.value) return
  if (isMacToggleKey(event, { multiple: ctx.multiple.value, mac: platform.mac })) {
    event.preventDefault()
    if (!event.repeat) {
      ctx.pressItem(index.value, { shiftKey: event.shiftKey, ctrlKey: true }, event)
    }
  } else if (event.key === 'Enter') {
    event.preventDefault()
    if (!event.repeat) press(event)
  } else if (event.key === ' ') {
    // Prevented by the list when Space continues a typeahead search.
    if (event.defaultPrevented) return
    event.preventDefault()
    spacePressed = !event.repeat
  }
}

function onKeyup(event: KeyboardEvent) {
  if (event.target !== event.currentTarget) return
  if (event.key === ' ' && spacePressed) {
    spacePressed = false
    press(event)
  }
}

function onMousedown(event: MouseEvent) {
  // A press with a modifier selects items without selecting the text between them.
  if (
    !ctx.disabled.value &&
    event.button === 0 &&
    ctx.multiple.value !== false &&
    (event.shiftKey || event.ctrlKey || event.metaKey)
  ) {
    event.preventDefault()
    element.value?.focus({ preventScroll: true })
  }
}

function onFocus(event: FocusEvent) {
  if (index.value !== -1) ctx.focusItem(index.value, event)
}

function onBlur(event: FocusEvent) {
  spacePressed = false
  // Focus moving to another item keeps the highlight, which follows focus.
  const list = ctx.listEl.value
  const next = event.relatedTarget as Node | null
  if (contains(list, next) && (next !== list || ctx.isHoldingFocus())) return
  ctx.unhighlightItem(event)
}

const state = computed<ListboxItemState>(() => ({
  disabled: disabled.value,
  selected: selected.value,
  highlighted: highlighted.value,
}))

const rootProps = computed(() =>
  mergeProps(
    {
      role: 'option',
      type: props.nativeButton ? 'button' : undefined,
      'aria-selected': selected.value ? 'true' : 'false',
      'aria-disabled': disabled.value ? 'true' : undefined,
      tabindex: active.value && !ctx.disabled.value ? 0 : -1,
      onKeydown,
      onKeyup,
      onMousedown,
      onFocus,
      onBlur,
      onClick: (event: MouseEvent) => press(event),
    },
    dataAttrs({
      selected: selected.value,
      highlighted: highlighted.value,
      disabled: disabled.value,
    }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
