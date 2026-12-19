import { computed, nextTick, ref, shallowRef, watch, type WritableComputedRef } from 'vue'
import { useRovingFocus } from '../../internal/composite'
import { useDirection } from '../../internal/direction'
import type { Side } from '../../internal/floating'
import { isExemptTarget, useLayer } from '../../internal/layer'
import { useHideOthers, useScrollLock } from '../../internal/modal'
import { platform } from '../../internal/platform'
import { useTransitionStatus } from '../../internal/transition'
import { useId, createChangeDetails } from '../../utils'
import { useFieldControl } from '../field'
import {
  chipCollection,
  itemCollection,
  provideComboboxRootContext,
  type AutocompleteMode,
  type ComboboxChangeEventDetails,
  type ComboboxChangeReason,
  type ComboboxHighlightEventDetails,
  type ComboboxHighlightReason,
  type ComboboxOpenChangeEventDetails,
  type ComboboxRootContext,
} from './context'
import {
  createFilter,
  defaultItemToStringLabel,
  defaultItemToStringValue,
  flattenItems,
  getItemCollection,
  isGroupedItems,
  type ComboboxFilterFn,
  type ComboboxItemCollection,
} from './filter'

/** Props shared by `Combobox.Root` and `Autocomplete.Root`. */
export interface ComboboxSharedRootProps {
  /** Items to display: a flat array, `{ value, items }` groups or a `createItems()` collection. */
  items?: readonly unknown[] | ComboboxItemCollection
  /** Externally filtered items, used instead of filtering `items` internally. */
  filteredItems?: readonly unknown[]
  /** Matches items against the query. `null` disables filtering. Defaults to a `contains` filter. */
  filter?: ComboboxFilterFn | null
  /** Maximum number of items to display. `-1` means no limit. */
  limit?: number
  /** Locale used by the default filter. */
  locale?: Intl.LocalesArgument
  /** Whether moving the pointer over items highlights them. */
  highlightItemOnHover?: boolean
  /** Whether arrow key navigation loops through the input at the ends of the list. */
  loopFocus?: boolean
  /** Locks page scroll and makes outside content inert while open. */
  modal?: boolean
  /** Whether the list is rendered inline, without a popup (keyboard navigation works while closed). */
  inline?: boolean
  /** Whether items are laid out in rows (`Combobox.Row`); the list gets `role="grid"`. */
  grid?: boolean
  /** Whether the popup opens when the input is clicked. */
  openOnInputClick?: boolean
  /** Whether the items are externally virtualized: navigation uses the filtered items' indices. */
  virtualized?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  /** Identifies the field when a form is submitted. */
  name?: string
  /** Id of the form that owns the internal input. */
  form?: string
  /** Id of the input. */
  id?: string
}

export interface ComboboxCoreProps extends ComboboxSharedRootProps {
  autoHighlight?: boolean | 'always'
  keepHighlight?: boolean
  multiple?: boolean
  mode?: AutocompleteMode
  submitOnItemClick?: boolean
  itemToStringLabel?: (value: unknown) => string
  itemToStringValue?: (value: unknown) => string
  isItemEqualToValue?: (itemValue: unknown, value: unknown) => boolean
}

export interface ComboboxCoreCallbacks {
  openChange: (open: boolean, details: ComboboxOpenChangeEventDetails) => void
  openChangeComplete: (open: boolean) => void
  valueChange: (value: unknown, details: ComboboxChangeEventDetails) => void
  inputValueChange: (value: string, details: ComboboxChangeEventDetails) => void
  itemHighlighted: (value: unknown, details: ComboboxHighlightEventDetails) => void
}

/** Imperative actions exposed by the Root through a template ref (Base UI `actionsRef`). */
export interface ComboboxRootActions {
  /** Closes the popup with the `imperative-action` reason. */
  close: () => void
  /** Ends a closing phase held by `preventUnmountOnClose()` (or cuts the exit animation short). */
  unmount: () => void
}

export interface ComboboxCoreState {
  open: WritableComputedRef<boolean>
  inputValue: WritableComputedRef<string>
  /** Selected value (combobox only). */
  selected?: WritableComputedRef<unknown>
}

type PendingHighlight = 'first' | 'last' | 'selected-first' | 'selected-last' | null

interface HighlightEntry {
  value: unknown
  element: HTMLElement | undefined
  disabled: boolean
}

/** State machine shared by `Combobox.Root` and `Autocomplete.Root`. */
export function useComboboxRoot(
  variant: 'combobox' | 'autocomplete',
  props: ComboboxCoreProps,
  state: ComboboxCoreState,
  callbacks: ComboboxCoreCallbacks,
) {
  const isAutocomplete = variant === 'autocomplete'
  const collection = itemCollection.provideCollection()
  const chips = chipCollection.provideCollection()

  const inputEl = shallowRef<HTMLInputElement | null>(null)
  const triggerEl = shallowRef<HTMLElement | null>(null)
  const inputGroupEl = shallowRef<HTMLElement | null>(null)
  const chipsEl = shallowRef<HTMLElement | null>(null)
  const clearEl = shallowRef<HTMLElement | null>(null)
  const popupEl = shallowRef<HTMLElement | null>(null)
  const positionerEl = shallowRef<HTMLElement | null>(null)
  const listEl = shallowRef<HTMLElement | null>(null)
  const hiddenInputEl = shallowRef<HTMLInputElement | null>(null)
  const inputInsidePopup = ref(false)
  const externalInputs = ref(0)
  const labelId = ref<string>()
  const popupSide = ref<Side | null>(null)
  const listId = useId(undefined, 'combobox-list')

  const multiple = computed(() => !isAutocomplete && !!props.multiple)
  const mode = computed<AutocompleteMode>(() => (isAutocomplete ? (props.mode ?? 'list') : 'list'))
  const inline = computed(() => !!props.inline)
  const virtualized = computed(() => !!props.virtualized)
  const direction = useDirection()
  // Counted from setup so the server and the hydrating client agree before the input mounts.
  const hasExternalInput = computed(() => externalInputs.value > 0)

  const itemSource = computed(() => getItemCollection(props.items))
  const sourceItems = computed(
    () => itemSource.value?.data ?? (props.items as readonly unknown[] | undefined),
  )
  const valueOfItem = (item: unknown) => (itemSource.value ? itemSource.value.getValue(item) : item)

  function collectionLabel(value: unknown) {
    const source = itemSource.value
    if (!source || value == null) return undefined
    let item = source.findByValue(value)
    if (item === undefined && props.filteredItems) {
      item = flattenItems(props.filteredItems).find((i) => Object.is(source.getValue(i), value))
    }
    return item === undefined ? undefined : source.getLabel(item)
  }

  const itemToStringLabel = (value: unknown) =>
    isAutocomplete
      ? (props.itemToStringValue ?? defaultItemToStringLabel)(value)
      : (collectionLabel(value) ?? (props.itemToStringLabel ?? defaultItemToStringLabel)(value))
  const itemToStringValue = (value: unknown) =>
    isAutocomplete
      ? itemToStringLabel(value)
      : (props.itemToStringValue ?? defaultItemToStringValue)(value)
  const isEqual = (a: unknown, b: unknown) =>
    props.isItemEqualToValue && a != null && b != null
      ? props.isItemEqualToValue(a, b)
      : Object.is(a, b)

  const open = computed(() => state.open.value)
  const inputValue = computed(() => state.inputValue.value ?? '')
  const selectedValues = computed<unknown[]>(() => {
    if (isAutocomplete || !state.selected) return []
    const current = state.selected.value
    if (multiple.value) return Array.isArray(current) ? current : []
    return current == null ? [] : [current]
  })
  const value = computed(() => (isAutocomplete ? inputValue.value : state.selected?.value))
  const hasValue = computed(() =>
    isAutocomplete ? inputValue.value !== '' : selectedValues.value.length > 0,
  )
  const isSelected = (item: unknown) => selectedValues.value.some((v) => isEqual(item, v))

  const field = useFieldControl({
    id: () => props.id,
    name: () => props.name,
    disabled: () => props.disabled,
    value: () => (multiple.value ? selectedValues.value : (value.value ?? null)),
    validationElement: () => (isAutocomplete ? inputEl.value : hiddenInputEl.value),
    focusElement: () => (hasExternalInput.value ? inputEl.value : triggerEl.value),
  })
  const disabled = computed(() => field.disabled.value)
  const readOnly = computed(() => !!props.readOnly)

  // The typed query is kept apart from the input text, which inline completion replaces.
  const typedQuery = ref(inputValue.value)
  let navigationText: string | null = null
  watch(
    inputValue,
    (text) => {
      if (navigationText !== null && text === navigationText) return
      navigationText = null
      typedQuery.value = text
    },
    { flush: 'sync' },
  )

  const query = computed(() => {
    if (isAutocomplete) return typedQuery.value
    const text = inputValue.value
    const selected = selectedValues.value
    if (!multiple.value && selected.length && text === itemToStringLabel(selected[0])) return ''
    return text
  })

  const filtering = computed(() => mode.value === 'list' || mode.value === 'both')
  const inlineCompletion = computed(
    () => (mode.value === 'both' || mode.value === 'inline') && !readOnly.value,
  )
  const filterFn = computed<ComboboxFilterFn | null>(() => {
    if (props.filter === null) return null
    if (props.filter) return props.filter
    return createFilter({ locale: props.locale }).contains
  })

  function itemMatches(item: unknown) {
    const fn = filterFn.value
    const q = query.value
    if (!filtering.value || !fn || !q) return true
    return fn(item, q, itemSource.value?.getLabel ?? itemToStringLabel)
  }

  const hasItems = computed(() => props.items !== undefined || props.filteredItems !== undefined)

  const filteredItems = computed<unknown[]>(() => {
    const limit = props.limit ?? -1
    if (props.filteredItems) return [...props.filteredItems]
    const items = sourceItems.value ?? []
    if (isGroupedItems(items)) {
      let remaining = limit < 0 ? Infinity : limit
      const groups = []
      for (const group of items) {
        const matched = group.items.filter(itemMatches).slice(0, remaining)
        remaining -= matched.length
        if (matched.length) groups.push({ ...group, items: matched })
      }
      return groups
    }
    const matched = items.filter(itemMatches)
    return limit < 0 ? matched : matched.slice(0, limit)
  })

  const nullItemLabel = computed(() => {
    if (isAutocomplete || !sourceItems.value) return undefined
    const source = itemSource.value
    const item = flattenItems(sourceItems.value).find((entry) =>
      source
        ? source.getValue(entry) == null
        : typeof entry === 'object' && entry !== null && 'value' in entry && entry.value === null,
    )
    if (item === undefined) return undefined
    return source ? source.getLabel(item) : defaultItemToStringLabel(item)
  })

  const flatFilteredValues = computed(() => flattenItems(filteredItems.value).map(valueOfItem))
  const flatCount = computed(() => flatFilteredValues.value.length)

  let holdMounted = false
  const transition = useTransitionStatus(open, popupEl, {
    onComplete: (value) => callbacks.openChangeComplete(value),
    preventUnmount: () => holdMounted,
  })
  const { mounted, transitionAttrs } = transition
  const instant = ref<'click' | 'dismiss' | undefined>()

  const listEmpty = computed(() =>
    hasItems.value
      ? flatCount.value === 0
      : (mounted.value || inline.value) && collection.items.value.length === 0,
  )

  const highlightedIndex = ref(-1)
  const roving = useRovingFocus({
    items: () => collection.elements.value,
    highlightedIndex,
    focusItems: false,
    loop: false,
  })

  function setInputValue(
    next: string,
    reason: ComboboxChangeReason,
    event?: Event,
    extra?: { isItemPress?: boolean },
    shared?: ComboboxChangeEventDetails,
  ) {
    if (next === inputValue.value) return true
    const details = shared ?? createChangeDetails(reason, event, extra)
    callbacks.inputValueChange(next, details)
    if (details.isCanceled) return false
    state.inputValue.value = next
    if (isAutocomplete && reason !== 'list-navigation') field.onValueChange()
    return true
  }

  function setSelected(
    next: unknown,
    reason: ComboboxChangeReason,
    event?: Event,
    shared?: ComboboxChangeEventDetails,
  ) {
    if (!state.selected) return false
    const details = shared ?? createChangeDetails(reason, event)
    callbacks.valueChange(next, details)
    if (details.isCanceled) return false
    state.selected.value = next
    field.onValueChange()
    return true
  }

  function entryAt(index: number): HighlightEntry | undefined {
    if (index < 0) return undefined
    if (virtualized.value) {
      if (index >= flatCount.value) return undefined
      const rendered = collection.items.value.find((item) => item.data.index === index)
      return {
        value: flatFilteredValues.value[index],
        element: rendered?.element,
        disabled: !!rendered?.data.disabled,
      }
    }
    const item = collection.items.value[index]
    return item && { value: item.data.value, element: item.element, disabled: item.data.disabled }
  }

  const highlightedElement = computed(() => entryAt(highlightedIndex.value)?.element)

  function setHighlighted(index: number, reason: ComboboxHighlightReason, event?: Event) {
    if (index === highlightedIndex.value) return
    highlightedIndex.value = index
    const entry = entryAt(index)
    callbacks.itemHighlighted(entry?.value, { reason, event, index })
    if (reason !== 'keyboard') return
    if (inlineCompletion.value) {
      const text = entry ? itemToStringLabel(entry.value) : typedQuery.value
      navigationText = text
      setInputValue(text, 'list-navigation', event)
    }
    entry?.element?.scrollIntoView?.({ block: 'nearest' })
  }

  const firstIndex = () => (virtualized.value ? (flatCount.value ? 0 : -1) : roving.first())
  const lastIndex = () => (virtualized.value ? flatCount.value - 1 : roving.last())
  function stepIndex(from: number, step: 1 | -1) {
    if (!virtualized.value) return roving.findIndex(from, step, false)
    const next = from + step
    return next >= 0 && next < flatCount.value ? next : -1
  }

  let pending: PendingHighlight = null
  let pendingEvent: Event | undefined

  function resolvePending() {
    if (!pending) return
    const items = collection.items.value
    if (virtualized.value ? !flatCount.value : !items.length) return
    let index = -1
    if (pending === 'selected-first' || pending === 'selected-last') {
      index = virtualized.value
        ? flatFilteredValues.value.findIndex(isSelected)
        : items.findIndex((item) => !item.data.disabled && isSelected(item.data.value))
    }
    if (index < 0) index = pending.endsWith('last') ? lastIndex() : firstIndex()
    const reason: ComboboxHighlightReason =
      pendingEvent instanceof KeyboardEvent ? 'keyboard' : 'none'
    const event = pendingEvent
    pending = null
    pendingEvent = undefined
    setHighlighted(index, reason, event)
  }

  function requestHighlight(kind: Exclude<PendingHighlight, null>, event?: Event) {
    pending = kind
    pendingEvent = event
    nextTick(resolvePending)
  }

  watch(collection.elements, (elements) => {
    if (!virtualized.value && highlightedIndex.value >= elements.length) setHighlighted(-1, 'none')
    resolvePending()
  })
  watch(flatCount, (count) => {
    if (!virtualized.value) return
    if (highlightedIndex.value >= count) setHighlighted(-1, 'none')
    resolvePending()
  })

  watch(query, (q) => {
    if (props.autoHighlight === 'always' || (props.autoHighlight && q !== '')) {
      highlightedIndex.value = -1
      requestHighlight('first')
    } else {
      setHighlighted(-1, 'none')
    }
  })

  function setOpen(next: boolean, reason: ComboboxChangeReason, event?: Event) {
    if (next === open.value) return false
    if (next && disabled.value) return false
    let preventUnmount = false
    const details = createChangeDetails(reason, event, {
      preventUnmountOnClose: () => {
        preventUnmount = true
      },
    })
    callbacks.openChange(next, details)
    if (details.isCanceled) return false
    holdMounted = !next && preventUnmount
    if (next) instant.value = reason === 'trigger-press' ? 'click' : undefined
    else
      instant.value = reason === 'escape-key' || reason === 'outside-press' ? 'dismiss' : undefined
    state.open.value = next
    if (next) {
      if (props.autoHighlight === 'always') requestHighlight('first')
      return true
    }
    resetOnClose(reason, event)
    return true
  }

  // Resets the query, highlight and input text once per open cycle, including when a controlled
  // `open` is closed from outside (for example by a surrounding Dialog).
  let closeResetPending = false
  watch(
    open,
    (isOpen) => {
      if (isOpen) closeResetPending = true
      else if (closeResetPending) resetOnClose('none')
    },
    { immediate: true },
  )

  function resetOnClose(reason: ComboboxChangeReason, event?: Event) {
    closeResetPending = false
    pending = null
    setHighlighted(-1, 'none')
    if (isAutocomplete) {
      if (reason === 'escape-key' && navigationText !== null) {
        setInputValue(typedQuery.value, reason, event)
      }
      navigationText = null
      typedQuery.value = inputValue.value
    } else if (multiple.value) {
      setInputValue('', 'input-clear', event, { isItemPress: reason === 'item-press' })
    } else if (reason !== 'item-press') {
      const selected = selectedValues.value[0]
      setInputValue(selected === undefined ? '' : itemToStringLabel(selected), reason, event)
    }
  }

  function unmount() {
    holdMounted = false
    transition.unmount()
  }

  watch(
    () => state.selected?.value,
    (current) => {
      if (isAutocomplete || multiple.value) return
      const label = current == null ? '' : itemToStringLabel(current)
      if (inputValue.value !== label) state.inputValue.value = label
    },
  )

  const layer = useLayer({
    open: () => open.value && !inline.value,
    elements: () => [positionerEl, popupEl],
    triggers: () => [inputEl, triggerEl, inputGroupEl, chipsEl, clearEl],
    modal: () => !!props.modal,
    kind: 'combobox',
    onDismiss: (reason, event) => setOpen(false, reason, event),
  })

  const anchorEl = computed<HTMLElement | null>(() => {
    if (inputGroupEl.value) return inputGroupEl.value
    if (hasExternalInput.value) return chipsEl.value ?? inputEl.value
    return triggerEl.value ?? inputEl.value
  })

  useScrollLock(() => open.value && !!props.modal)
  useHideOthers(
    () => open.value && !!props.modal,
    () => [
      ...layer.subtreeElements.value,
      ...[anchorEl.value, inputEl.value, triggerEl.value].filter((el): el is HTMLElement => !!el),
    ],
  )

  function syncInputElement() {
    nextTick(() => {
      const el = inputEl.value
      if (el && el.value !== inputValue.value) el.value = inputValue.value
    })
  }

  function onInput(event: Event) {
    const target = event.target as HTMLInputElement
    if (readOnly.value || disabled.value) return
    const next = target.value
    setInputValue(next, next === '' ? 'input-clear' : 'input-change', event)
    syncInputElement()
    if (!isAutocomplete && !multiple.value && next === '' && selectedValues.value.length) {
      setSelected(null, 'input-clear', event)
    }
    if (!open.value && !inline.value && next !== '') setOpen(true, 'input-change', event)
  }

  function selectItem(item: unknown, event: Event) {
    if (readOnly.value || disabled.value) return
    if (isAutocomplete) {
      navigationText = null
      setInputValue(itemToStringLabel(item), 'item-press', event)
      setOpen(false, 'item-press', event)
      if (props.submitOnItemClick) {
        const form = inputEl.value?.form
        nextTick(() => form?.requestSubmit())
      }
      return
    }
    if (multiple.value) {
      const current = selectedValues.value
      const next = isSelected(item) ? current.filter((v) => !isEqual(item, v)) : [...current, item]
      if (!setSelected(next, 'item-press', event) || inputValue.value.trim() === '') return
      if (inputInsidePopup.value || inline.value) {
        setInputValue('', 'input-clear', event, { isItemPress: true })
      } else setOpen(false, 'item-press', event)
      return
    }
    if (!setSelected(item, 'item-press', event)) return
    setInputValue(itemToStringLabel(item), 'item-press', event)
    setOpen(false, 'item-press', event)
  }

  function removeValue(item: unknown, reason: ComboboxChangeReason, event?: Event) {
    if (readOnly.value || disabled.value) return
    setSelected(
      selectedValues.value.filter((v) => !isEqual(item, v)),
      reason,
      event,
    )
  }

  function clear(event: Event) {
    if (readOnly.value || disabled.value) return
    if (!isAutocomplete && hasValue.value) {
      setSelected(multiple.value ? [] : null, 'clear-press', event)
    }
    setInputValue('', 'clear-press', event)
    focusInput()
  }

  function registeredValues() {
    if (sourceItems.value) return flattenItems(sourceItems.value).map(valueOfItem)
    return collection.items.value.map((item) => item.data.value)
  }

  function focusInput() {
    inputEl.value?.focus()
  }

  function navigate(step: 1 | -1, event: KeyboardEvent) {
    const current = highlightedIndex.value
    let next: number
    if (current < 0) next = step === 1 ? firstIndex() : lastIndex()
    else {
      next = stepIndex(current, step)
      if (next < 0) next = props.loopFocus === false ? current : -1
    }
    setHighlighted(next, 'keyboard', event)
  }

  /** Items grouped by their closest `role="row"` ancestor, in DOM order. */
  function gridRows() {
    const rows: number[][] = []
    let previousRow: Element | null | undefined
    collection.elements.value.forEach((element, index) => {
      const row = element.closest('[role="row"]')
      if (rows.length && row && row === previousRow) rows[rows.length - 1].push(index)
      else rows.push([index])
      previousRow = row
    })
    return rows
  }

  function navigateGrid(key: string, event: KeyboardEvent) {
    const rows = gridRows()
    const current = highlightedIndex.value
    const loop = props.loopFocus !== false
    const enabled = (index: number) => !collection.items.value[index]?.data.disabled
    const rowIndex = rows.findIndex((row) => row.includes(current))

    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      if (rowIndex < 0) return
      const row = rows[rowIndex]
      const column = row.indexOf(current)
      const step = (key === 'ArrowRight') !== (direction.value === 'rtl') ? 1 : -1
      for (let n = 1; n < row.length; n++) {
        let target = column + step * n
        if (target < 0 || target >= row.length) {
          if (!loop) return
          target = (target + row.length) % row.length
        }
        if (enabled(row[target])) return setHighlighted(row[target], 'keyboard', event)
      }
      return
    }

    const step = key === 'ArrowDown' ? 1 : -1
    if (rowIndex < 0)
      return setHighlighted(step === 1 ? firstIndex() : lastIndex(), 'keyboard', event)
    const column = rows[rowIndex].indexOf(current)
    for (let r = rowIndex + step; r >= 0 && r < rows.length; r += step) {
      const row = rows[r]
      const start = Math.min(column, row.length - 1)
      const target = row
        .map((index, position) => ({ index, distance: Math.abs(position - start) }))
        .filter(({ index }) => enabled(index))
        .sort((a, b) => a.distance - b.distance)[0]
      if (target) return setHighlighted(target.index, 'keyboard', event)
    }
    if (loop) setHighlighted(-1, 'keyboard', event)
  }

  function clearOnEscape(event: KeyboardEvent) {
    const nothingSelected = selectedValues.value.length === 0
    const details = createChangeDetails('escape-key', event)
    setInputValue('', 'escape-key', event, undefined, details)
    if (!isAutocomplete) setSelected(multiple.value ? [] : null, 'escape-key', event, details)
    if (!nothingSelected && !inline.value && !details.isPropagationAllowed) event.stopPropagation()
  }

  function clickEntry(entry: HighlightEntry, event: KeyboardEvent) {
    if (entry.disabled) return
    if (entry.element) entry.element.click()
    else selectItem(entry.value, event)
  }

  // Firefox places the caret on the visual (not logical) edge in RTL inputs.
  function moveCaretToEdge(event: KeyboardEvent, input: HTMLInputElement) {
    event.preventDefault()
    event.stopPropagation()
    const rtl = direction.value === 'rtl'
    const toStart = event.key === 'Home'
    const cursor = toStart !== (platform.gecko && rtl) ? 0 : input.value.length
    input.setSelectionRange(cursor, cursor)
    const scrollAmount = input.scrollWidth - input.clientWidth
    input.scrollLeft = toStart ? 0 : rtl ? -scrollAmount : scrollAmount
  }

  function onInputKeydown(event: KeyboardEvent) {
    if (event.isComposing || disabled.value) return
    const active = open.value || inline.value
    const input = event.currentTarget as HTMLInputElement
    const modified = event.ctrlKey || event.shiftKey || event.altKey || event.metaKey

    if (!modified && !readOnly.value) {
      if (event.key === 'Home' || event.key === 'End') return moveCaretToEdge(event, input)
      if (event.key === 'Escape' && !mounted.value) return clearOnEscape(event)
      if (event.key === ' ' && open.value && input.value === '') {
        event.preventDefault()
        event.stopPropagation()
        const entry = entryAt(highlightedIndex.value)
        if (entry) clickEntry(entry, event)
        return
      }
    }

    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault()
        const step = event.key === 'ArrowDown' ? 1 : -1
        if (!active) {
          setOpen(true, 'list-navigation', event)
          requestHighlight(step === 1 ? 'selected-first' : 'selected-last', event)
          return
        }
        if (props.grid && !virtualized.value) navigateGrid(event.key, event)
        else navigate(step, event)
        return
      }
      case 'Enter': {
        if (modified) return
        const entry = active ? entryAt(highlightedIndex.value) : undefined
        if (!entry) {
          if (open.value && !inline.value && !readOnly.value) setOpen(false, 'none', event)
          return
        }
        event.preventDefault()
        event.stopPropagation()
        if (!readOnly.value) clickEntry(entry, event)
        return
      }
      case 'Backspace': {
        const values = selectedValues.value
        if (multiple.value && inputValue.value === '' && values.length && !readOnly.value) {
          removeValue(values[values.length - 1], 'none', event)
        }
        return
      }
      case 'ArrowRight':
      case 'ArrowLeft': {
        if (props.grid && active && highlightedIndex.value >= 0) {
          event.preventDefault()
          navigateGrid(event.key, event)
          return
        }
        if (event.key === 'ArrowRight') return
        const chipEls = chips.elements.value
        if (
          multiple.value &&
          chipEls.length &&
          input.selectionStart === 0 &&
          input.selectionEnd === 0
        ) {
          event.preventDefault()
          chipEls[chipEls.length - 1].focus()
        }
        return
      }
    }
  }

  function onInputBlur(event: FocusEvent) {
    field.onBlur()
    if (!open.value || inline.value) return
    const next = event.relatedTarget as Node | null
    if (next && (layer.contains(next, { triggers: true }) || isExemptTarget(next))) return
    setOpen(false, 'focus-out', event)
  }

  const context: ComboboxRootContext = {
    variant,
    open,
    setOpen,
    mounted,
    transitionAttrs,
    transitionStatus: transition.transitionStatus,
    inline,
    instant,
    virtualized,
    grid: computed(() => !!props.grid),
    modal: computed(() => !!props.modal),
    disabled,
    readOnly,
    required: computed(() => !!props.required),
    multiple,
    mode,
    inputValue,
    onInput,
    selectedValues,
    value,
    hasValue,
    isSelected,
    selectItem,
    removeValue,
    clear,
    itemToStringLabel,
    itemToStringValue,
    hasItems,
    filteredItems,
    flatFilteredValues,
    nullItemLabel,
    isEqual,
    itemMatches: (item) => hasItems.value || itemMatches(item),
    listEmpty,
    highlightedIndex,
    highlightedElement,
    setHighlighted,
    highlightItemOnHover: computed(() => props.highlightItemOnHover !== false),
    keepHighlight: computed(() => !!props.keepHighlight),
    openOnInputClick: computed(() => !!props.openOnInputClick),
    collection,
    chips,
    onInputKeydown,
    onInputBlur,
    focusInput,
    inputEl,
    inputInsidePopup,
    externalInputs,
    hasExternalInput,
    triggerEl,
    inputGroupEl,
    chipsEl,
    clearEl,
    popupEl,
    positionerEl,
    listEl,
    anchorEl,
    listId,
    labelId,
    popupSide,
    layer,
    field,
    name: field.name,
    form: computed(() => props.form),
    popupId: computed(() => `${field.id.value}-popup`),
    registeredValues,
    commitValue: (next, reason, event) => {
      if (!readOnly.value && !disabled.value) setSelected(next, reason, event)
    },
  }
  provideComboboxRootContext(context)

  const actions: ComboboxRootActions = {
    close: () => void setOpen(false, 'imperative-action'),
    unmount,
  }

  return { context, actions, hiddenInputEl, setOpen, setInputValue }
}
