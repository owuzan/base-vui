<script setup lang="ts">
import {
  computed,
  onMounted,
  onScopeDispose,
  onUpdated,
  ref,
  shallowRef,
  useAttrs,
  watch,
} from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, focusElement, mergeProps, useId } from '../../utils'
import {
  provideSelectItemContext,
  useOptionalSelectGroupContext,
  useSelectCollectionItem,
  useSelectRootContext,
} from './context'
import { scrollIntoViewNearest } from './scroll'

export interface SelectItemProps extends PrimitiveProps {
  /** The value this item represents. `null` acts as a placeholder item. */
  value?: unknown
  /** Text used for typeahead and filtering. Defaults to the item text content. */
  label?: string
  disabled?: boolean
  /** Set to `true` when rendering a native `<button>` (via `as` / `asChild`). */
  nativeButton?: boolean
  id?: string
}

export interface SelectItemState {
  selected: boolean
  highlighted: boolean
  disabled: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<SelectItemProps>(), { as: 'div', nativeButton: false })
defineSlots<{ default?: (state: SelectItemState) => unknown }>()

const attrs = useAttrs()
const ctx = useSelectRootContext('Item')
const group = useOptionalSelectGroupContext()
const { forwardRef, element } = useForwardElement()
const textEl = shallowRef<HTMLElement | null>(null)
const id = useId(() => props.id, 'select-item')
const itemValue = computed(() => (props.value === undefined ? null : props.value))

// Filtering matches all of the item's text, including indicators, unless `label` is set.
const text = ref('')
const readText = () => (text.value = element.value?.textContent?.trim() ?? '')
onMounted(readText)
onUpdated(readText)
const hidden = computed(() => !!ctx.filter && !ctx.filter.matches(props.label ?? text.value))
if (group) onScopeDispose(group.registerItem(() => hidden.value))

const { index } = useSelectCollectionItem(element, () => ({
  value: itemValue.value,
  disabled: !!props.disabled,
  textElement: textEl.value,
  hidden: hidden.value,
  getLabel: () => props.label ?? (textEl.value ?? element.value)?.textContent?.trim() ?? '',
}))

const disabled = computed(() => !!props.disabled || ctx.disabled.value)
const selected = computed(() => ctx.isSelected(itemValue.value))
const highlighted = computed(() => index.value >= 0 && ctx.highlightedIndex.value === index.value)

provideSelectItemContext({ selected, highlighted, disabled, textEl })

// With a filter input focus stays in the input, so keyboard highlights scroll items into view.
watch(highlighted, (isHighlighted) => {
  const scroller = ctx.scrollerEl.value
  if (!isHighlighted || !ctx.filter?.keyboardModality.value || !scroller || !element.value) return
  scrollIntoViewNearest(scroller, element.value)
})

function select(event: Event) {
  if (disabled.value) return
  ctx.selectItem(itemValue.value, event)
}

function onFocus() {
  if (index.value >= 0 && ctx.highlightedIndex.value !== index.value) {
    ctx.highlight(index.value, 'none')
  }
}

function onPointermove(event: PointerEvent) {
  if (!ctx.open.value || event.pointerType === 'touch' || !ctx.highlightItemOnHover.value) return
  if (disabled.value) return
  if (ctx.filter) ctx.filter.keyboardModality.value = false
  if (highlighted.value) return
  ctx.highlight(index.value, 'pointer', event)
  if (!ctx.filter) focusElement(element.value, { preventScroll: true })
}

function onPointerleave(event: PointerEvent) {
  // A closing popup must not pull focus back from the trigger it was just returned to.
  if (!ctx.open.value || event.pointerType === 'touch') return
  if (!highlighted.value || !ctx.highlightItemOnHover.value) return
  if (ctx.filter) {
    // Chromium fires boundary events when a re-filtered list moves items under a resting pointer.
    if (ctx.filter.keyboardModality.value) return
    if (ctx.filter.autoHighlight.value !== 'always') ctx.highlight(-1, 'pointer', event)
    return
  }
  ctx.highlight(-1, 'pointer', event)
  focusElement(ctx.popupEl.value, { preventScroll: true })
}

function onMousedown(event: MouseEvent) {
  // Keep focus in the filter input.
  if (ctx.filter) event.preventDefault()
}

function onMouseup(event: MouseEvent) {
  // Press on the trigger, drag onto an item and release selects it. The delay ignores the
  // release of a quick click that opened the popup over this item.
  const press = ctx.triggerPress
  if (!press.active || event.button !== 0 || performance.now() - press.time < 300) return
  select(event)
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter') {
    event.preventDefault()
    select(event)
  } else if (event.key === ' ') {
    if (performance.now() - ctx.typeahead.lastKeyTime < 750) return
    event.preventDefault()
    select(event)
  }
}

const state = computed<SelectItemState>(() => ({
  selected: selected.value,
  highlighted: highlighted.value,
  disabled: disabled.value,
}))

const rootProps = computed(() =>
  mergeProps(
    {
      id: id.value,
      role: 'option',
      type: props.nativeButton ? 'button' : undefined,
      tabindex: highlighted.value && !ctx.filter ? 0 : -1,
      hidden: hidden.value || undefined,
      'aria-selected': selected.value ? 'true' : 'false',
      'aria-disabled': disabled.value ? 'true' : undefined,
      onFocus,
      onPointermove,
      onPointerleave,
      onMousedown,
      onMouseup,
      onKeydown,
      onClick: select,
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
