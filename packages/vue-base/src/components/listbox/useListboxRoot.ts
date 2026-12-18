import { computed, ref, shallowRef, watch, type WritableComputedRef } from 'vue'
import { useDirection } from '../../internal/direction'
import { useTypeahead } from '../../internal/composite'
import { platform } from '../../internal/platform'
import { createChangeDetails, getActiveElement, useId } from '../../utils'
import {
  listboxCollection,
  type ListboxOrientation,
  type ListboxRootChangeEventDetails,
  type ListboxRootContext,
  type ListboxRootHighlightEventDetails,
} from './context'
import { resolveListKeyCommand, type ListboxMultiple, type ListKeyCommand } from './keyCommand'
import {
  createListSelection,
  isSameSelection,
  resolveItemReference,
  type ItemReference,
  type ListboxSelectionReason,
} from './selection'

const KEYS_THAT_KEEP_TYPING = new Set(['Shift', 'CapsLock', 'AltGraph', 'Dead'])

export interface UseListboxRootOptions {
  value: WritableComputedRef<unknown>
  controlled: () => boolean
  multiple: () => ListboxMultiple
  activateOnFocus: () => boolean
  orientation: () => ListboxOrientation
  disabled: () => boolean
  onValueChange: (value: unknown, details: ListboxRootChangeEventDetails) => void
  onItemHighlighted: (value: unknown, details: ListboxRootHighlightEventDetails) => void
}

/** The text of an item as assistive technology reads it, without `aria-hidden` content. */
function getItemText(element: HTMLElement | undefined): string {
  if (!element) return ''
  if (!element.querySelector('[aria-hidden="true"]')) return element.textContent?.trim() ?? ''
  const collect = (node: Node): string => {
    let text = ''
    node.childNodes.forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) text += child.nodeValue ?? ''
      else if (
        child.nodeType === Node.ELEMENT_NODE &&
        (child as Element).getAttribute('aria-hidden') !== 'true'
      ) {
        text += collect(child)
      }
    })
    return text
  }
  return collect(element).trim()
}

/** Focuses an item and scrolls it into view by the smallest amount. */
function focusAndReveal(element: HTMLElement, preventScroll: boolean) {
  element.focus({ preventScroll: true })
  if (!preventScroll) element.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
}

export function useListboxRoot(options: UseListboxRootOptions): ListboxRootContext {
  const collection = listboxCollection.provideCollection()
  const direction = useDirection()
  const id = useId(undefined, 'listbox')
  const labelId = ref<string | undefined>()
  const listEl = shallowRef<HTMLElement | null>(null)
  const activeIndex = ref<number | null>(null)
  const itemFocused = ref(false)
  const pointerPressed = { value: false }

  const multiple = computed(() => options.multiple())
  const disabled = computed(() => options.disabled())
  const orientation = computed(() => options.orientation())
  const isMultiple = computed(() => multiple.value !== false)

  const selectedValues = computed<unknown[]>(() => {
    const value = options.value.value
    if (isMultiple.value) return Array.isArray(value) ? value : []
    // `null` is a value an item can have, so it's selected while the value is `null`.
    return [value]
  })
  const selectedSet = computed(() => new Set(selectedValues.value))

  watch(isMultiple, (next) => {
    if (options.controlled()) return
    const value = options.value.value
    if (next) options.value.value = value == null ? [] : [value]
    else if (Array.isArray(value)) options.value.value = value[0] ?? null
  })

  const items = () => collection.items.value
  const count = () => items().length
  const hasItemAt = (index: number) => index >= 0 && index < count()
  const valueAt = (index: number) => items()[index]?.data.value
  const getElement = (index: number) => items()[index]?.element
  const indexOfValue = (value: unknown) =>
    items().findIndex((item) => Object.is(item.data.value, value))
  const isItemDisabled = (index: number) => disabled.value || !!items()[index]?.data.disabled

  /** The first selected item, or the first enabled one (APG listbox pattern). */
  function getTabStopIndex() {
    const list = items()
    if (selectedValues.value.length > 0) {
      const index = list.findIndex((item) => selectedSet.value.has(item.data.value))
      if (index !== -1) return index
    }
    const enabled = list.findIndex((item) => !item.data.disabled)
    return enabled === -1 ? 0 : enabled
  }

  let highlightEvent: Event | undefined
  function updateWithEvent(update: () => void, event: Event | undefined) {
    highlightEvent = event
    update()
  }
  function setActiveIndex(index: number | null, event?: Event) {
    if (index === activeIndex.value) return
    updateWithEvent(() => (activeIndex.value = index), event)
  }

  function setValue(next: unknown[], details: ListboxRootChangeEventDetails) {
    if (isSameSelection(next, selectedValues.value)) return
    const nextValue = isMultiple.value ? next : (next[0] ?? null)
    options.onValueChange(nextValue, details)
    if (details.isCanceled) return
    options.value.value = nextValue
  }

  function commit(next: unknown[], reason: ListboxSelectionReason, event: Event) {
    const details = createChangeDetails(
      reason,
      event as MouseEvent | KeyboardEvent,
    ) as ListboxRootChangeEventDetails
    setValue(next, details)
    return details
  }

  const selection = createListSelection({
    multiple: () => multiple.value,
    value: () => selectedValues.value,
    count,
    hasItemAt,
    valueAt,
    indexOfValue,
    isItemDisabled,
    getTabStopIndex,
    commit,
  })

  function highlightItem(index: number, event?: Event) {
    // An item taking focus after a keyboard move keeps the keydown as the reason.
    if (index === activeIndex.value && itemFocused.value) return
    if (index !== activeIndex.value) selection.endKeyboardRange()
    updateWithEvent(() => {
      activeIndex.value = index
      itemFocused.value = true
    }, event)
  }

  function unhighlightItem(event?: Event) {
    if (!itemFocused.value) return
    updateWithEvent(() => (itemFocused.value = false), event)
  }

  // Focus handling: focus and the tab stop follow their item when items come and go. When the
  // focused item stops rendering, the list holds focus until the items have settled.
  let pending: { item: ItemReference; lastIndex: number } | null = null
  let awaitingItem: { fromPress: boolean } | null = null
  let focusingIndex: number | null = null
  const source = { valueAt, indexOfValue }

  function focusElement(element: HTMLElement, index: number, preventScroll = false) {
    focusingIndex = index
    try {
      focusAndReveal(element, preventScroll)
    } finally {
      focusingIndex = null
    }
  }

  function moveTo(index: number, event: Event | undefined) {
    const element = getElement(index)
    if (!element) return false
    pending = null
    awaitingItem = null
    highlightItem(index, event)
    focusElement(element, index)
    return true
  }

  function resolvePending(entry: NonNullable<typeof pending>) {
    entry.item.index = resolveItemReference(source, entry.item)
    if (entry.item.index !== -1) entry.lastIndex = entry.item.index
    return entry.item.index
  }

  function itemMounted(element: HTMLElement | undefined, value: unknown) {
    const entry = pending
    if (!entry || !element || !Object.is(entry.item.value, value)) return
    const index = resolvePending(entry)
    const list = listEl.value
    if (index === -1 || !list || getActiveElement(list.ownerDocument) !== list) return
    focusElement(element, index, true)
  }

  function itemUnmounting(element: HTMLElement | null, value: unknown) {
    const list = listEl.value
    if (!element || !list || getActiveElement(element.ownerDocument) !== element) return
    if (disabled.value || !itemFocused.value) {
      unhighlightItem()
      list.focus({ preventScroll: true })
      awaitingItem = null
      return
    }
    const index = indexOfValue(value)
    pending = {
      item: { index, value },
      lastIndex: index === -1 ? (activeIndex.value ?? -1) : index,
    }
    list.focus({ preventScroll: true })
    if (getActiveElement(list.ownerDocument) !== list) pending = null
  }

  function findItemAtOrBefore(index: number): number | null {
    for (let position = Math.min(index, count() - 1); position >= 0; position -= 1) {
      if (getElement(position)) return position
    }
    return null
  }

  function itemsChanged() {
    const list = listEl.value
    const focused = list ? getActiveElement(list.ownerDocument) : null

    if (!itemFocused.value) {
      const tabStop = getTabStopIndex()
      setActiveIndex(tabStop)
      if (awaitingItem && !disabled.value && list && focused === list) {
        const element = getElement(tabStop)
        if (element) {
          const { fromPress } = awaitingItem
          awaitingItem = null
          focusElement(element, tabStop, fromPress)
        }
      }
      return
    }

    const focusedIndex = focused ? collection.elements.value.indexOf(focused as HTMLElement) : -1
    if (focusedIndex !== -1) {
      setActiveIndex(focusedIndex)
      return
    }

    const listHasFocus = !!list && focused === list
    let pendingRemoved = false
    if (listHasFocus && pending) {
      const entry = pending
      const pendingIndex = resolvePending(entry)
      if (pendingIndex === -1) {
        pending = null
        pendingRemoved = true
        const neighbor = findItemAtOrBefore(entry.lastIndex)
        if (neighbor !== null) {
          moveTo(neighbor, undefined)
          return
        }
      } else if (pendingIndex !== activeIndex.value) {
        setActiveIndex(pendingIndex)
        itemMounted(getElement(pendingIndex), entry.item.value)
        return
      }
    }

    const current = pendingRemoved ? -1 : (activeIndex.value ?? -1)
    if (getElement(current)) {
      if (listHasFocus) moveTo(current, undefined)
      return
    }

    const tabStop = getTabStopIndex()
    if (listHasFocus && getElement(tabStop)) {
      moveTo(tabStop, undefined)
    } else {
      pending = null
      setActiveIndex(tabStop)
    }
  }

  watch([() => collection.items.value, selectedValues], itemsChanged, { flush: 'post' })

  const highlightedIndex = computed(() =>
    itemFocused.value && !disabled.value ? activeIndex.value : null,
  )

  let lastReported: { index: number; value: unknown } = { index: -1, value: undefined }
  watch(
    () => {
      const highlighted = highlightedIndex.value
      const index = highlighted !== null && hasItemAt(highlighted) ? highlighted : -1
      return [index, valueAt(index)] as const
    },
    ([index, value]) => {
      if (index === lastReported.index && Object.is(value, lastReported.value)) return
      lastReported = { index, value }
      const event = highlightEvent
      highlightEvent = undefined
      options.onItemHighlighted(value, {
        reason: event?.type === 'keydown' ? 'keyboard' : 'none',
        event,
        index,
      })
    },
  )

  function navigateToItem(index: number, event: KeyboardEvent) {
    if (moveTo(index, event) && options.activateOnFocus()) return selection.moveTo(index, event)
    return undefined
  }

  function runKeyCommand(command: ListKeyCommand, event: KeyboardEvent) {
    switch (command.type) {
      case 'move':
        if (command.focusOnly) moveTo(command.index, event)
        else navigateToItem(command.index, event)
        break
      case 'extend': {
        const range = selection.getKeyboardRange(activeIndex.value as number)
        moveTo(command.index, event)
        selection.extendTo(command.index, range, event)
        break
      }
      case 'selectRange':
        selection.selectRange(command.from, command.to, command.focusIndex, event)
        moveTo(command.focusIndex, event)
        break
      case 'selectAll':
        selection.selectAll(event)
        break
      default:
    }
  }

  let typeaheadEvent: KeyboardEvent | undefined
  let typeaheadMatching = false
  const typeahead = useTypeahead({
    labels: () => items().map((item) => item.data.label ?? getItemText(item.element)),
    currentIndex: () => activeIndex.value ?? -1,
    onMatch: (index) => {
      const event = typeaheadEvent
      if (!event) return
      event.preventDefault()
      typeaheadMatching = true
      let details: ReturnType<typeof navigateToItem>
      try {
        details = navigateToItem(index, event)
      } finally {
        typeaheadMatching = false
      }
      if (!details?.isPropagationAllowed) event.stopPropagation()
    },
  })

  function isTypeaheadKey(event: KeyboardEvent) {
    return (
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      (event.key !== ' ' || (!event.shiftKey && typeahead.isTyping()))
    )
  }

  watch(disabled, (isDisabled) => {
    if (isDisabled) typeahead.reset()
  })

  function onListKeydown(event: KeyboardEvent) {
    if (disabled.value) return
    pointerPressed.value = false
    if (isTypeaheadKey(event)) {
      typeaheadEvent = event
      try {
        typeahead.onKeydown(event)
      } finally {
        typeaheadEvent = undefined
      }
    } else if (!KEYS_THAT_KEEP_TYPING.has(event.key)) {
      typeahead.reset()
    }
    const command = resolveListKeyCommand(event, {
      orientation: orientation.value,
      rtl: direction.value === 'rtl',
      currentIndex: activeIndex.value,
      count: count(),
      multiple: multiple.value,
      activateOnFocus: options.activateOnFocus(),
      mac: platform.mac,
    })
    if (command) {
      event.preventDefault()
      runKeyCommand(command, event)
    }
  }

  return {
    id,
    labelId,
    multiple,
    orientation,
    disabled,
    listEl,
    activeIndex,
    highlightedIndex,
    isSelected: (value) => selectedSet.value.has(value),
    isItemDisabled,
    pointerPressed,
    pressItem: (index, modifiers, event) => {
      if (!isItemDisabled(index)) selection.press(index, modifiers, event)
    },
    focusList: () => {
      if (pending || disabled.value) return
      const index = activeIndex.value ?? getTabStopIndex()
      const element = getElement(index)
      if (element) {
        awaitingItem = null
        focusAndReveal(element, pointerPressed.value)
      } else {
        awaitingItem = { fromPress: pointerPressed.value }
      }
    },
    leaveList: (leave, event) => {
      pending = null
      awaitingItem = null
      if (leave.unhighlight) unhighlightItem(event)
      if (leave.resetTabStop) setActiveIndex(getTabStopIndex(), event)
    },
    focusItem: (index, event) => {
      highlightItem(focusingIndex ?? index, event)
      pending = null
      awaitingItem = null
    },
    unhighlightItem,
    isHoldingFocus: () => activeIndex.value !== null && pending !== null,
    itemMounted,
    itemUnmounting,
    onListKeydown,
    isTypeaheadKey,
    isTypeaheadMatching: () => typeaheadMatching,
    endTypeahead: typeahead.reset,
  }
}
