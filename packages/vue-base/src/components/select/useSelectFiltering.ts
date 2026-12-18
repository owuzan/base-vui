import { computed, ref, shallowRef, watch, type ComputedRef, type Ref, type ShallowRef } from 'vue'
import type { Collection, useRovingFocus } from '../../internal/composite'
import { createChangeDetails, focusElement } from '../../utils'
import { createFilter } from '../combobox/filter'
import type {
  SelectFilterChangeEventDetails,
  SelectFilterChangeEventReason,
  SelectFilterContext,
  SelectFilterProviderContext,
  SelectItemData,
  SelectOpenChangeReason,
  SelectOpenMethod,
  SelectRootContext,
} from './context'

/** Collator based matchers that ignore case, accents and punctuation (Base UI `Select.useFilter`). */
export function createSelectFilter(options: { locale?: Intl.LocalesArgument } = {}) {
  return createFilter({ ignorePunctuation: true, ...options })
}

export interface UseSelectFilteringOptions {
  provider: SelectFilterProviderContext
  open: Ref<boolean>
  mounted: Ref<boolean>
  openMethod: Ref<SelectOpenMethod | null>
  disabled: ComputedRef<boolean>
  collection: Collection<SelectItemData>
  highlightedIndex: Ref<number>
  roving: ReturnType<typeof useRovingFocus>
  highlight: SelectRootContext['highlight']
  triggerEl: ShallowRef<HTMLElement | null>
  setOpen: (open: boolean, reason: SelectOpenChangeReason, event?: Event) => void
  isEqual: (itemValue: unknown, value: unknown) => boolean
}

/** The filtering half of a `Select.Root` wrapped in `Select.FilterProvider`. */
export function useSelectFiltering(options: UseSelectFilteringOptions) {
  const { provider, open, mounted, collection, highlightedIndex, roving, highlight } = options

  const inputEl = shallowRef<HTMLInputElement | null>(null)
  const inputFocusVisible = ref(false)
  const keyboardModality = ref(false)
  const closeQuery = ref<string | null>(null)
  let pendingReset = false
  let toggled: { value: unknown } | null = null

  const autoHighlight = computed(() => provider.autoHighlight())
  const query = computed(() => {
    if (!mounted.value) return ''
    if (!open.value && closeQuery.value !== null) return closeQuery.value
    return provider.query.value
  })
  const trimmed = computed(() => query.value.trim())
  const defaultFilter = createSelectFilter()
  const active = computed(() => trimmed.value !== '' && provider.filter() !== null)

  function matches(text: string) {
    if (!active.value) return true
    const custom = provider.filter()
    return custom ? custom(text, trimmed.value) : defaultFilter.contains(text, trimmed.value)
  }

  function setQuery(
    value: string,
    reason: SelectFilterChangeEventReason,
    event?: Event,
    extra: { isItemPress?: boolean } = {},
  ) {
    const details: SelectFilterChangeEventDetails = createChangeDetails(reason, event, extra)
    provider.setQuery(value, details)
    return !details.isCanceled
  }

  function settleReset() {
    pendingReset = false
    closeQuery.value = null
    if (provider.query.value !== '') setQuery('', 'popup-close')
  }

  watch(open, (isOpen, wasOpen) => {
    if (isOpen) {
      const keyboard = options.openMethod.value === 'keyboard'
      inputFocusVisible.value = keyboard
      keyboardModality.value = keyboard
      if (pendingReset) settleReset()
    } else if (wasOpen && provider.query.value !== '') {
      closeQuery.value = provider.query.value
      pendingReset = true
    }
  })

  const isHidden = (el: HTMLElement) =>
    !!collection.items.value.find((item) => item.element === el)?.data.hidden
  const firstVisible = () => roving.first()
  const autoHighlightEnabled = () =>
    autoHighlight.value === 'always' || (!!autoHighlight.value && trimmed.value !== '')

  // A changed query invalidates the positional highlight, or moves it to the first match.
  watch(
    trimmed,
    () => {
      if (!open.value) return
      const restore = toggled
      toggled = null
      if (restore && trimmed.value === '') {
        const index = collection.items.value.findIndex((item) =>
          options.isEqual(item.data.value, restore.value),
        )
        if (index >= 0) {
          highlight(index, 'none')
          return
        }
      }
      highlight(autoHighlightEnabled() ? firstVisible() : -1, 'none')
    },
    { flush: 'post' },
  )

  function navigate(key: string, event: KeyboardEvent) {
    event.preventDefault()
    event.stopPropagation()
    const loop = !!autoHighlight.value
    const current = highlightedIndex.value
    let next: number
    if (key === 'Home') next = roving.first()
    else if (key === 'End') next = roving.last()
    else {
      const step = key === 'ArrowDown' ? 1 : -1
      next =
        current < 0
          ? step === 1
            ? roving.first()
            : roving.last()
          : roving.findIndex(current, step, false)
      if (next < 0 && loop) next = step === 1 ? roving.first() : roving.last()
    }
    highlight(next, 'keyboard', event)
  }

  function activate(event: KeyboardEvent) {
    event.preventDefault()
    const item = collection.elements.value[highlightedIndex.value]
    if (item && !isHidden(item)) item.click()
  }

  // Keys while the input owns the keyboard: text editing stays in the input, vertical arrows
  // move the virtual highlight, Enter and (on an empty input) Space press the highlighted item.
  function onKeydown(event: KeyboardEvent) {
    if (!open.value || event.isComposing || event.keyCode === 229) return
    keyboardModality.value = true
    const { key } = event
    const hasValue = (inputEl.value?.value ?? provider.query.value) !== ''
    const hasActive = highlightedIndex.value >= 0
    if (key === 'Tab') {
      if (!event.shiftKey) return
      event.preventDefault()
      event.stopPropagation()
      options.setOpen(false, 'focus-out', event)
      if (!open.value) focusElement(options.triggerEl.value)
      return
    }
    if (key === 'Enter') {
      if (hasActive) activate(event)
      else event.preventDefault()
      return
    }
    const isArrow = key.startsWith('Arrow')
    const isBoundary = key === 'Home' || key === 'End'
    if (event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) {
      if (isArrow || isBoundary || key.length === 1) event.stopPropagation()
      return
    }
    if (key === ' ' && !hasValue) {
      if (hasActive) activate(event)
      else event.preventDefault()
      return
    }
    if (key.length === 1) {
      event.stopPropagation()
      return
    }
    if (isBoundary) {
      if (hasActive && !hasValue) navigate(key, event)
      else event.stopPropagation()
      return
    }
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      navigate(key, event)
      return
    }
    if (isArrow && hasValue) event.stopPropagation()
  }

  function onItemToggle(value: unknown, event?: Event) {
    if (trimmed.value === '') return
    toggled = { value }
    if (!setQuery('', 'input-clear', event, { isItemPress: true })) toggled = null
  }

  const context: SelectFilterContext = {
    query,
    inputValue: computed(() =>
      !open.value && closeQuery.value !== null ? closeQuery.value : provider.query.value,
    ),
    setQuery,
    matches,
    active,
    autoHighlight,
    inputEl,
    inputFocusVisible,
    keyboardModality,
    visibleCount: computed(() => collection.items.value.filter((item) => !item.data.hidden).length),
    onKeydown,
  }

  return {
    context,
    onItemToggle,
    onClosed: () => {
      if (pendingReset) settleReset()
    },
  }
}
