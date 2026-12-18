import { toValue, type MaybeRefOrGetter, type Ref } from 'vue'
import { focusElement } from '../../utils/dom'
import { useDirection, type TextDirection } from '../direction'
import { useTypeahead } from './useTypeahead'

export type Orientation = 'horizontal' | 'vertical' | 'both'

export interface UseRovingFocusOptions {
  /** Item elements in order (e.g. `collection.elements.value`). */
  items: () => HTMLElement[]
  highlightedIndex: Ref<number>
  orientation?: MaybeRefOrGetter<Orientation>
  loop?: MaybeRefOrGetter<boolean>
  direction?: MaybeRefOrGetter<TextDirection>
  /** Move DOM focus to highlighted items (roving tabindex). `false` for aria-activedescendant. */
  focusItems?: MaybeRefOrGetter<boolean>
  /** Skip disabled items while navigating. Default: true. */
  skipDisabled?: MaybeRefOrGetter<boolean>
  isDisabled?: (element: HTMLElement, index: number) => boolean
  homeEnd?: MaybeRefOrGetter<boolean>
  typeahead?: MaybeRefOrGetter<boolean>
  getLabel?: (element: HTMLElement) => string
  /** Called after keyboard navigation changed the highlighted index. */
  onNavigate?: (index: number, event: KeyboardEvent) => void
}

export function isElementDisabled(el: HTMLElement) {
  return (
    el.hasAttribute('disabled') ||
    el.getAttribute('aria-disabled') === 'true' ||
    el.hasAttribute('data-disabled')
  )
}

function defaultLabel(el: HTMLElement) {
  return el.getAttribute('data-label') ?? el.getAttribute('aria-label') ?? el.textContent ?? ''
}

/** Arrow key, Home/End and typeahead navigation with roving tabindex for composite widgets. */
export function useRovingFocus(options: UseRovingFocusOptions) {
  const contextDirection = useDirection()
  const direction = () => toValue(options.direction) ?? contextDirection.value
  const isDisabled = (el: HTMLElement, index: number) =>
    (options.isDisabled ?? isElementDisabled)(el, index)
  const canHighlight = (el: HTMLElement, index: number) =>
    toValue(options.skipDisabled) === false || !isDisabled(el, index)

  function highlight(index: number, opts: { focus?: boolean; preventScroll?: boolean } = {}) {
    options.highlightedIndex.value = index
    const el = options.items()[index]
    if (el && (opts.focus ?? toValue(options.focusItems) ?? true)) {
      focusElement(el, { preventScroll: opts.preventScroll ?? false })
    }
  }

  function findIndex(from: number, step: 1 | -1, loop: boolean): number {
    const items = options.items()
    const count = items.length
    let index = from
    for (let i = 0; i < count; i++) {
      index += step
      if (index < 0 || index >= count) {
        if (!loop) return -1
        index = (index + count) % count
      }
      if (canHighlight(items[index], index)) return index
    }
    return -1
  }

  const first = () => findIndex(-1, 1, false)
  const last = () => findIndex(options.items().length, -1, false)

  function getTabIndex(index: number): 0 | -1 {
    const items = options.items()
    const current = options.highlightedIndex.value
    const active = current >= 0 && current < items.length ? current : first()
    return index === active ? 0 : -1
  }

  const typeahead = useTypeahead({
    labels: () =>
      options
        .items()
        .map((el, i) => (canHighlight(el, i) ? (options.getLabel ?? defaultLabel)(el) : null)),
    currentIndex: () => options.highlightedIndex.value,
    onMatch: (index) => highlight(index),
  })

  /** Handles navigation keys. Returns true (and prevents default) when the key was handled. */
  function onKeydown(event: KeyboardEvent): boolean {
    const orientation = toValue(options.orientation) ?? 'vertical'
    const loop = toValue(options.loop) ?? true
    const rtl = direction() === 'rtl'
    const horizontal = orientation !== 'vertical'
    const vertical = orientation !== 'horizontal'
    const current = options.highlightedIndex.value
    let next: number | undefined

    switch (event.key) {
      case 'ArrowDown':
        if (vertical) next = findIndex(current, 1, loop)
        break
      case 'ArrowUp':
        if (vertical) next = current < 0 ? last() : findIndex(current, -1, loop)
        break
      case 'ArrowRight':
        if (horizontal) next = findIndex(current, rtl ? -1 : 1, loop)
        break
      case 'ArrowLeft':
        if (horizontal) next = findIndex(current, rtl ? 1 : -1, loop)
        break
      case 'Home':
        if (toValue(options.homeEnd) !== false) next = first()
        break
      case 'End':
        if (toValue(options.homeEnd) !== false) next = last()
        break
      default:
        if (toValue(options.typeahead) && typeahead.onKeydown(event)) {
          return true
        }
        return false
    }

    if (next === undefined) return false
    event.preventDefault()
    if (next >= 0) {
      highlight(next)
      options.onNavigate?.(next, event)
    }
    return true
  }

  return { onKeydown, highlight, getTabIndex, first, last, findIndex }
}
