import type { ListboxMultiple } from './keyCommand'

export type ListboxSelectionReason = 'item-press' | 'list-navigation'

export interface PressModifiers {
  shiftKey?: boolean
  /** Ctrl, or Cmd on macOS. */
  ctrlKey?: boolean
}

/** An item remembered by value, with the position it was last seen at. */
export interface ItemReference {
  index: number
  value: unknown
}

export interface ItemSource {
  valueAt: (index: number) => unknown
  indexOfValue: (value: unknown) => number
}

export interface SelectionStore extends ItemSource {
  multiple: () => ListboxMultiple
  /** Selected values; an array even in single selection mode. */
  value: () => unknown[]
  count: () => number
  hasItemAt: (index: number) => boolean
  isItemDisabled: (index: number) => boolean
  getTabStopIndex: () => number
  /** Applies the next selection, even when it's the same as the current one. */
  commit: (next: unknown[], reason: ListboxSelectionReason, event: Event) => CommitResult
}

export function createItemReference(source: ItemSource, index: number): ItemReference {
  return { index, value: source.valueAt(index) }
}

/** Where a referenced item is now, or `-1` when it's gone. */
export function resolveItemReference(source: ItemSource, reference: ItemReference) {
  if (reference.index >= 0 && Object.is(source.valueAt(reference.index), reference.value)) {
    return reference.index
  }
  return source.indexOfValue(reference.value)
}

export interface CommitResult {
  readonly isCanceled: boolean
  readonly isPropagationAllowed: boolean
}

export interface KeyboardRange {
  anchorIndex: number
  previousRange: unknown[] | null
}

function enabledValueAt(store: SelectionStore, index: number): unknown {
  if (!store.hasItemAt(index) || store.isItemDisabled(index)) return undefined
  return store.valueAt(index)
}

function enabledValuesBetween(store: SelectionStore, from: number, to: number): unknown[] {
  const values: unknown[] = []
  for (let i = Math.min(from, to); i <= Math.max(from, to); i += 1) {
    const value = enabledValueAt(store, i)
    if (value !== undefined) values.push(value)
  }
  return values
}

/** With multiple selection, selected disabled items stay selected: users can't deselect them. */
function replaceWith(current: unknown[], store: SelectionStore, values: unknown[]): unknown[] {
  if (store.multiple() === false || current.length === 0) return values
  const disabledValues = new Set<unknown>()
  for (let i = 0; i < store.count(); i += 1) {
    if (store.isItemDisabled(i)) disabledValues.add(store.valueAt(i))
  }
  const selectedDisabled = current.filter((value) => disabledValues.has(value))
  return selectedDisabled.length === 0 ? values : [...values, ...selectedDisabled]
}

function select(current: unknown[], store: SelectionStore, index: number): unknown[] {
  const value = enabledValueAt(store, index)
  return value === undefined ? current : replaceWith(current, store, [value])
}

function toggle(current: unknown[], store: SelectionStore, index: number): unknown[] {
  const value = enabledValueAt(store, index)
  if (value === undefined) return current
  const next = current.filter((v) => !Object.is(v, value))
  return next.length === current.length ? [...current, value] : next
}

function addRange(current: unknown[], range: unknown[]): unknown[] {
  const selected = new Set(current)
  const added = range.filter((value) => !selected.has(value))
  return added.length === 0 ? current : current.concat(added)
}

/** Shift+click and Shift+Arrow deselect every enabled item that leaves the range. */
function resizeRange(store: SelectionStore, previousRange: unknown[] | null, range: unknown[]) {
  const value = store.value()
  if (!previousRange) return addRange(value, range)
  const leaving = new Set(previousRange)
  for (const item of range) leaving.delete(item)
  if (leaving.size === 0) return addRange(value, range)
  const removed = new Set<unknown>()
  for (let i = 0; i < store.count() && removed.size < leaving.size; i += 1) {
    const item = enabledValueAt(store, i)
    if (leaving.has(item)) removed.add(item)
  }
  const retained = removed.size === 0 ? value : value.filter((item) => !removed.has(item))
  return addRange(retained, range)
}

/** The APG listbox selection gestures, with the anchor that Shift+press extends a range from. */
export function createListSelection(store: SelectionStore) {
  let pressAnchor: ItemReference | null = null
  let anchorFocus: ItemReference | null = null
  let activeRange: unknown[] | null = null

  const anchorAt = (index: number) => createItemReference(store, index)
  function resolveAnchor(anchor: ItemReference | null): number | null {
    if (!anchor) return null
    const index = resolveItemReference(store, anchor)
    return index === -1 ? null : index
  }

  function press(index: number, modifiers: PressModifiers, event: Event) {
    const { shiftKey = false, ctrlKey = false } = modifiers
    const multiple = store.multiple()
    const value = store.value()
    let next: unknown[]
    let nextAnchor = index
    let nextRange: unknown[] | null = null
    if (shiftKey && multiple) {
      const anchor = resolveAnchor(pressAnchor)
      nextAnchor = anchor ?? store.getTabStopIndex()
      const range = enabledValuesBetween(store, nextAnchor, index)
      if (ctrlKey) {
        next = addRange(value, range)
      } else {
        nextRange = range
        next = resizeRange(store, anchor === null ? null : activeRange, range)
      }
      if (next === value) return
    } else if (multiple === true || (multiple === 'opt-in' && ctrlKey)) {
      next = toggle(value, store, index)
    } else {
      next = select(value, store, index)
    }
    if (store.commit(next, 'item-press', event).isCanceled) return
    pressAnchor = anchorAt(nextAnchor)
    anchorFocus = anchorAt(index)
    activeRange = nextRange
  }

  /** Shift+Arrow continues a range while focus is still on the item that set the anchor. */
  function getKeyboardRange(focusedIndex: number): KeyboardRange {
    const pressIndex = resolveAnchor(pressAnchor)
    const continuing = pressIndex !== null && resolveAnchor(anchorFocus) === focusedIndex
    return {
      anchorIndex: continuing ? pressIndex : focusedIndex,
      previousRange: continuing ? activeRange : null,
    }
  }

  function endKeyboardRange() {
    anchorFocus = null
  }

  /** Selection follows focus; focus on a disabled item clears it. */
  function moveTo(index: number, event: Event): CommitResult {
    const next = store.isItemDisabled(index)
      ? store.multiple()
        ? []
        : [null]
      : select(store.value(), store, index)
    const details = store.commit(next, 'list-navigation', event)
    if (!details.isCanceled) {
      pressAnchor = anchorAt(index)
      anchorFocus = pressAnchor
      activeRange = null
    }
    return details
  }

  function extendTo(index: number, range: KeyboardRange, event: Event) {
    const nextRange = enabledValuesBetween(store, range.anchorIndex, index)
    const next = resizeRange(store, range.previousRange, nextRange)
    if (store.commit(next, 'list-navigation', event).isCanceled) return
    pressAnchor = anchorAt(range.anchorIndex)
    anchorFocus = anchorAt(index)
    activeRange = nextRange
  }

  function selectRange(from: number, to: number, anchorIndex: number, event: Event) {
    const next = addRange(store.value(), enabledValuesBetween(store, from, to))
    if (store.commit(next, 'list-navigation', event).isCanceled) return
    pressAnchor = anchorAt(anchorIndex)
    anchorFocus = anchorAt(anchorIndex)
    activeRange = null
  }

  /** Disabled items keep their state. */
  function selectAll(event: Event) {
    const selected = new Set(store.value())
    const next: unknown[] = []
    for (let i = 0; i < store.count(); i += 1) {
      const value = store.valueAt(i)
      if (store.hasItemAt(i) && (!store.isItemDisabled(i) || selected.has(value))) next.push(value)
    }
    if (!store.commit(next, 'list-navigation', event).isCanceled) activeRange = null
  }

  return { press, getKeyboardRange, endKeyboardRange, moveTo, extendTo, selectRange, selectAll }
}

/** Whether two selections hold the same values, in any order. */
export function isSameSelection(a: unknown[], b: unknown[]) {
  if (a === b) return true
  if (a.length !== b.length) return false
  const selected = new Set(b)
  return a.every((value) => selected.has(value))
}
