<script setup lang="ts">
import {
  computed,
  inject,
  nextTick,
  provide,
  ref,
  shallowRef,
  watch,
  type CSSProperties,
  type Ref,
} from 'vue'
import { useRovingFocus, useTypeahead, isElementDisabled } from '../../internal/composite'
import { useLayer } from '../../internal/layer'
import { useScrollLock } from '../../internal/modal'
import { useTransitionStatus } from '../../internal/transition'
import {
  useControllableState,
  useEventListener,
  useId,
  visuallyHiddenInput,
  createChangeDetails,
} from '../../utils'
import { useFieldControl } from '../field'
import {
  defaultItemToStringValue,
  provideSelectCollection,
  provideSelectRootContext,
  SelectFilterProviderKey,
  type SelectHighlightEventDetails,
  type SelectHighlightEventReason,
  type SelectItemEntry,
  type SelectItemGroup,
  type SelectItems,
  type SelectOpenChangeDetails,
  type SelectOpenChangeReason,
  type SelectOpenMethod,
  type SelectRootActions,
  type SelectRootContext,
  type SelectValueChangeDetails,
  type SelectValueChangeReason,
} from './context'
import { useSelectFiltering } from './useSelectFiltering'

export interface SelectRootProps {
  /** The selected value (controlled, `v-model`). An array when `multiple`. */
  modelValue?: unknown
  /** The initially selected value (uncontrolled). */
  defaultValue?: unknown
  /** Whether the popup is open (controlled, `v-model:open`). */
  open?: boolean
  /** Whether the popup is initially open (uncontrolled). */
  defaultOpen?: boolean
  /** Whether multiple items can be selected. The value is then an array. */
  multiple?: boolean
  /** Item labels (record, `{ label, value }[]` or groups), used by `Select.Value` and typeahead. */
  items?: SelectItems
  /** Converts a value to the label shown in `Select.Value`. */
  itemToStringLabel?: (value: unknown) => string
  /** Converts a value to the string submitted with the form. */
  itemToStringValue?: (value: unknown) => string
  /** Custom equality between an item value and the selected value. Defaults to `Object.is`. */
  isItemEqualToValue?: (itemValue: unknown, value: unknown) => boolean
  /** Locks page scroll and blocks outside pointer interaction while open. */
  modal?: boolean
  /** Whether moving the pointer over items highlights them. */
  highlightItemOnHover?: boolean
  /** Name of the hidden input submitted with the form. */
  name?: string
  /** Id of the `<form>` that owns the hidden input, when the select is rendered outside it. */
  form?: string
  /** Autofill hint for the hidden input. */
  autoComplete?: string
  /** Receives the hidden input element (a ref or a function ref). */
  inputRef?: Ref<HTMLInputElement | null> | ((el: HTMLInputElement | null) => void)
  /** Receives the imperative actions (`close`, `unmount`). Also available as the template ref. */
  actionsRef?: Ref<SelectRootActions | null> | ((actions: SelectRootActions | null) => void)
  /** Id of the trigger. */
  id?: string
  required?: boolean
  disabled?: boolean
  /** Whether the user is unable to change the value. */
  readOnly?: boolean
}

export interface SelectRootState {
  open: boolean
  value: unknown
}

const props = withDefaults(defineProps<SelectRootProps>(), {
  modelValue: undefined,
  defaultValue: undefined,
  open: undefined,
  items: undefined,
  itemToStringLabel: undefined,
  itemToStringValue: undefined,
  isItemEqualToValue: undefined,
  inputRef: undefined,
  actionsRef: undefined,
  modal: true,
  highlightItemOnHover: true,
})

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
  valueChange: [value: unknown, details: SelectValueChangeDetails]
  'update:open': [open: boolean]
  openChange: [open: boolean, details: SelectOpenChangeDetails]
  openChangeComplete: [open: boolean]
  itemHighlighted: [value: unknown, details: SelectHighlightEventDetails]
}>()

defineSlots<{ default?: (state: SelectRootState) => unknown }>()

// A select nested in this one's popup must not become filterable too.
const filterProvider = inject(SelectFilterProviderKey, null)
provide(SelectFilterProviderKey, null)

const value = useControllableState<unknown>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue !== undefined ? props.defaultValue : props.multiple ? [] : null,
  onChange: (next) => emit('update:modelValue', next),
})
const open = useControllableState({
  prop: () => props.open,
  defaultProp: props.defaultOpen ?? false,
  onChange: (next) => emit('update:open', next),
})

const multiple = computed(() => !!props.multiple)
const selectedValues = computed<unknown[]>(() => {
  const current = value.value
  if (multiple.value) return Array.isArray(current) ? current : []
  return current == null ? [] : [current]
})
const isEqual = (itemValue: unknown, current: unknown) =>
  props.isItemEqualToValue
    ? props.isItemEqualToValue(itemValue, current)
    : Object.is(itemValue, current)
const isSelected = (itemValue: unknown) => selectedValues.value.some((v) => isEqual(itemValue, v))
const toStringValue = (v: unknown) => (props.itemToStringValue ?? defaultItemToStringValue)(v)

const triggerEl = shallowRef<HTMLElement | null>(null)
const valueEl = shallowRef<HTMLElement | null>(null)
const positionerEl = shallowRef<HTMLElement | null>(null)
const popupEl = shallowRef<HTMLElement | null>(null)
const listEl = shallowRef<HTMLElement | null>(null)
const hiddenInput = shallowRef<HTMLInputElement | null>(null)
const scrollerEl = computed(() => listEl.value ?? popupEl.value)

watch(
  hiddenInput,
  (el) => {
    const target = props.inputRef
    if (typeof target === 'function') target(el)
    else if (target) target.value = el
  },
  { immediate: true, flush: 'sync' },
)

const field = useFieldControl({
  id: () => props.id,
  name: () => props.name,
  disabled: () => props.disabled,
  value: () => value.value,
  validationElement: hiddenInput,
  focusElement: triggerEl,
})

const isDisabled = computed(() => field.disabled.value)
const readOnly = computed(() => !!props.readOnly)
const required = computed(() => !!props.required)

const collection = provideSelectCollection()
const highlightedIndex = ref(-1)
const isHiddenItem = (el: HTMLElement) =>
  el.hasAttribute('hidden') ||
  !!collection.items.value.find((item) => item.element === el)?.data.hidden
const roving = useRovingFocus({
  items: () => collection.elements.value,
  highlightedIndex,
  orientation: 'vertical',
  loop: false,
  typeahead: () => !filterProvider,
  focusItems: () => !filterProvider,
  isDisabled: (el) => isElementDisabled(el) || isHiddenItem(el),
  getLabel: (el) =>
    collection.items.value.find((item) => item.element === el)?.data.getLabel() ??
    el.textContent ??
    '',
})

// Labels of the last rendered items, so `Select.Value` and closed typeahead keep working after
// the popup unmounts.
const renderedItems = shallowRef<Array<SelectItemEntry & { disabled: boolean }>>([])
watch(
  () => collection.items.value,
  (items) => {
    if (items.length === 0) return
    renderedItems.value = items.map(({ data }) => ({
      value: data.value,
      label: data.getLabel(),
      disabled: data.disabled,
    }))
  },
  { flush: 'post' },
)

function isGroup(item: unknown): item is SelectItemGroup {
  return !!item && typeof item === 'object' && Array.isArray((item as SelectItemGroup).items)
}

const itemsFromProp = computed<Array<SelectItemEntry & { disabled: boolean }> | null>(() => {
  const items = props.items
  if (!items) return null
  if (Array.isArray(items)) {
    const flat = (items as ReadonlyArray<SelectItemEntry | SelectItemGroup>).flatMap((item) =>
      isGroup(item) ? item.items : [item],
    )
    return flat.map((item) => ({ ...item, disabled: false }))
  }
  return Object.entries(items as Record<string, string>).map(([key, label]) => ({
    value: key,
    label,
    disabled: false,
  }))
})
const knownItems = () => itemsFromProp.value ?? renderedItems.value

function getLabel(v: unknown): string {
  if (props.itemToStringLabel) return props.itemToStringLabel(v)
  const entry =
    itemsFromProp.value?.find((item) => isEqual(item.value, v)) ??
    collection.items.value.find((item) => isEqual(item.data.value, v))?.data ??
    renderedItems.value.find((item) => isEqual(item.value, v))
  if (entry) return 'getLabel' in entry ? entry.getLabel() : entry.label
  if (v != null && typeof v === 'object' && 'label' in v) return String(v.label)
  return v == null ? '' : String(v)
}

const closeReason = ref<SelectOpenChangeReason | null>(null)
const openMethod = ref<SelectOpenMethod | null>(null)
const openHighlight = ref<'first' | 'last'>('first')
let preventUnmount = false

function setOpen(next: boolean, reason: SelectOpenChangeReason, event?: Event) {
  if (next === open.value) return
  if (next && isDisabled.value) return
  let keepMounted = false
  const details = createChangeDetails(
    reason,
    event,
    { preventUnmountOnClose: () => (keepMounted = true) },
    triggerEl.value ?? undefined,
  )
  emit('openChange', next, details)
  if (details.isCanceled) return
  preventUnmount = !next && keepMounted
  closeReason.value = next ? null : reason
  if (next) highlight(-1, 'none', event)
  open.value = next
}

function commitValue(next: unknown, reason: SelectValueChangeReason, event?: Event) {
  const details = createChangeDetails(reason, event)
  emit('valueChange', next, details)
  if (details.isCanceled) return false
  value.value = next
  field.onValueChange()
  return true
}

function selectItem(itemValue: unknown, event?: Event) {
  if (isDisabled.value || readOnly.value) return
  if (multiple.value) {
    const current = selectedValues.value
    const next = isSelected(itemValue)
      ? current.filter((v) => !isEqual(itemValue, v))
      : [...current, itemValue]
    if (commitValue(next, 'item-press', event)) filter?.onItemToggle(itemValue, event)
    return
  }
  if (!isSelected(itemValue) && !commitValue(itemValue, 'item-press', event)) return
  setOpen(false, 'item-press', event)
}

const layer = useLayer({
  open,
  elements: () => [positionerEl, popupEl],
  triggers: () => [triggerEl],
  modal: () => props.modal,
  kind: 'select',
  onDismiss: (reason, event) => setOpen(false, reason, event),
})

const { mounted, transitionAttrs, transitionStatus, unmount } = useTransitionStatus(open, popupEl, {
  onComplete: (next) => emit('openChangeComplete', next),
  preventUnmount: () => preventUnmount,
})
useScrollLock(() => open.value && props.modal)

const scroll = ref({ top: 0, max: 0 })
function updateScroll() {
  const el = scrollerEl.value
  scroll.value = el
    ? { top: el.scrollTop, max: Math.max(0, el.scrollHeight - el.clientHeight) }
    : { top: 0, max: 0 }
}
useEventListener(scrollerEl, 'scroll', updateScroll, { passive: true })

// Typeahead on the closed trigger selects the matching item directly.
let typeaheadEvent: Event | undefined
const closedTypeahead = useTypeahead({
  labels: () => knownItems().map((item) => (item.disabled ? null : item.label)),
  currentIndex: () => knownItems().findIndex((item) => isSelected(item.value)),
  onMatch: (index) => {
    const item = knownItems()[index]
    if (item && !isSelected(item.value)) commitValue(item.value, 'none', typeaheadEvent)
  },
})

let highlightEvent: Event | undefined
function setHighlightEvent(event: Event | undefined) {
  highlightEvent = event
}

function highlight(
  index: number,
  reason: SelectHighlightEventReason,
  event?: Event,
  options: { focus?: boolean } = {},
) {
  highlightEvent = reason === 'none' ? undefined : event
  if (options.focus) roving.highlight(index)
  else highlightedIndex.value = index
}

const visibleElements = () => collection.elements.value.filter((el) => !isHiddenItem(el))

function firstEnabledIndex(from: 'first' | 'last') {
  return from === 'first' ? roving.first() : roving.last()
}

// `itemHighlighted` reports the highlighted value whenever the index or the item at it changes.
let reported: { index: number; value: unknown } = { index: -1, value: undefined }
watch(
  () => {
    const index = highlightedIndex.value
    const item = index >= 0 ? collection.items.value[index] : undefined
    return { index, item }
  },
  ({ index, item }) => {
    if (index >= 0 && !item) return
    const itemValue = item ? item.data.value : undefined
    if (index === reported.index && Object.is(itemValue, reported.value)) return
    reported = { index, value: itemValue }
    const event = highlightEvent
    highlightEvent = undefined
    const reason: SelectHighlightEventReason = !event
      ? 'none'
      : event.type.startsWith('key')
        ? 'keyboard'
        : 'pointer'
    emit('itemHighlighted', itemValue, {
      reason,
      event,
      index: item ? visibleElements().indexOf(item.element) : -1,
    })
  },
  { flush: 'sync' },
)

const listId = useId(undefined, 'select-list')
const popupId = useId(undefined, 'select-popup')

const filter = filterProvider
  ? useSelectFiltering({
      provider: filterProvider,
      open,
      mounted,
      openMethod,
      disabled: isDisabled,
      collection,
      highlightedIndex,
      roving,
      highlight,
      triggerEl,
      setOpen,
      isEqual,
    })
  : null

const context: SelectRootContext = {
  open,
  mounted,
  transitionAttrs,
  transitionStatus,
  instant: ref(undefined),
  setOpen,
  closeReason,
  openMethod,
  openHighlight,
  value,
  hasValue: computed(() => selectedValues.value.length > 0),
  multiple,
  disabled: isDisabled,
  readOnly,
  required,
  modal: computed(() => props.modal),
  highlightItemOnHover: computed(() => props.highlightItemOnHover),
  isSelected,
  selectItem,
  getLabel,
  field,
  labelId: ref<string | undefined>(),
  layer,
  listId,
  popupId,
  popupSide: ref(null),
  triggerEl,
  valueEl,
  positionerEl,
  popupEl,
  listEl,
  scrollerEl,
  collection,
  highlightedIndex,
  highlight,
  setHighlightEvent,
  firstEnabledIndex,
  roving,
  selectedIndex: computed(() =>
    collection.items.value.findIndex((item) => isSelected(item.data.value)),
  ),
  alignedMode: ref(false),
  alignedScrollerHeight: ref('none'),
  positionPopup: shallowRef(null),
  scroll,
  updateScroll,
  triggerPress: { active: false, time: 0 },
  typeahead: { lastKeyTime: -Infinity },
  triggerTypeahead: (event) => {
    if (multiple.value || readOnly.value || isDisabled.value) return false
    typeaheadEvent = event
    return closedTypeahead.onKeydown(event)
  },
  filter: filter?.context ?? null,
}
provideSelectRootContext(context)

const actions: SelectRootActions = {
  close: () => setOpen(false, 'imperative-action'),
  unmount: () => {
    preventUnmount = false
    unmount()
  },
}
watch(
  () => props.actionsRef,
  (target) => {
    if (typeof target === 'function') target(actions)
    else if (target) target.value = actions
  },
  { immediate: true },
)
defineExpose(actions)

const serializedValue = computed(() =>
  multiple.value
    ? selectedValues.value.map(toStringValue).join(',')
    : toStringValue(selectedValues.value[0] ?? null),
)

// Browser autofill writes the hidden input: match it against item values, then labels.
function onHiddenInputChange(event: Event) {
  if (multiple.value || isDisabled.value || readOnly.value) return
  const next = (event.target as HTMLInputElement).value.toLowerCase()
  const items = knownItems()
  const match =
    items.find((item) => toStringValue(item.value).toLowerCase() === next) ??
    items.find((item) => item.label.toLowerCase() === next)
  if (match && !isSelected(match.value)) commitValue(match.value, 'none', event)
}

const hiddenInputStyle: CSSProperties = { ...visuallyHiddenInput, opacity: 0 }

// The query resets once the popup has finished closing.
watch(mounted, (isMounted) => {
  if (!isMounted) void nextTick(() => filter?.onClosed())
})
</script>

<template>
  <slot :open="open" :value="value" />
  <input
    ref="hiddenInput"
    :name="multiple ? undefined : field.name.value"
    :form="form"
    :value="serializedValue"
    :required="required && !(multiple && selectedValues.length > 0)"
    :disabled="isDisabled"
    :readonly="readOnly"
    tabindex="-1"
    aria-hidden="true"
    :autocomplete="autoComplete"
    :style="hiddenInputStyle"
    @focus="triggerEl?.focus()"
    @change="onHiddenInputChange"
  />
  <template v-if="multiple && field.name.value">
    <input
      v-for="(item, index) in selectedValues"
      :key="index"
      type="hidden"
      :form="form"
      :name="field.name.value"
      :value="toStringValue(item)"
      :disabled="isDisabled"
    />
  </template>
</template>
