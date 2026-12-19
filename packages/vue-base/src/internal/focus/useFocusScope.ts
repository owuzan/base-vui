import {
  isRef,
  nextTick,
  onScopeDispose,
  toValue,
  watch,
  type MaybeRefOrGetter,
  type Ref,
} from 'vue'
import {
  contains,
  focusElement,
  getActiveElement,
  getLastInteractionType,
  getTabbables,
  unrefElement,
  type InteractionType,
  type MaybeElementRef,
} from '../../utils/dom'
import { useEventListener } from '../../utils/useEventListener'
import { isExemptTarget } from '../layer/exempt'
import type { LayerApi } from '../layer/useLayer'

/** Base UI focus target: default (`true`), none (`false`), an element, or a function. */
export type FocusTarget =
  | boolean
  | HTMLElement
  | null
  | undefined
  | Ref<HTMLElement | null | undefined>
  | ((
      interactionType: InteractionType | undefined,
    ) => HTMLElement | boolean | null | undefined | void)

export interface UseFocusScopeOptions {
  /** Whether the scope is active (usually the open state). */
  active: MaybeRefOrGetter<boolean>
  container: MaybeElementRef
  /** Trap Tab and focus inside the container (modal layers). */
  trapped?: MaybeRefOrGetter<boolean>
  /** Focus moving into descendant layers of this layer is allowed. */
  layer?: LayerApi
  initialFocus?: () => FocusTarget
  finalFocus?: () => FocusTarget
  /** Default element for `initialFocus: true`. */
  defaultInitialFocus?: MaybeRefOrGetter<'first-tabbable' | 'container' | undefined>
  /** Return focus when deactivating (to `finalFocus`, or the element focused before activation). */
  returnFocus?: MaybeRefOrGetter<boolean>
  /** Returned to when nothing was focused before activation (Safari does not focus tapped buttons). */
  fallbackFocus?: () => HTMLElement | null | undefined
  /** Untrapped portaled popups: Tab out of the popup continues from `anchor` in the page. */
  anchor?: MaybeElementRef
  onTabOut?: (event: KeyboardEvent) => void
}

interface Scope {
  layer: LayerApi['node'] | undefined
  container: () => HTMLElement | undefined
  isAllowed: (target: Node) => boolean
  lastFocused: HTMLElement | null
}

const trapStack: Scope[] = []
let listening = false

function isNestedIn(scope: Scope, ancestor: Scope) {
  for (let node = scope.layer?.parent; node; node = node.parent) {
    if (node === ancestor.layer) return true
  }
  return false
}

// A trap that activates after one of its descendants (both opened at once) goes beneath it.
function pushTrap(scope: Scope) {
  const index = trapStack.findIndex((other) => isNestedIn(other, scope))
  if (index === -1) trapStack.push(scope)
  else trapStack.splice(index, 0, scope)
}

function topTrap() {
  return trapStack[trapStack.length - 1]
}

function focusInside(scope: Scope) {
  const container = scope.container()
  if (!container) return
  if (scope.lastFocused?.isConnected && contains(container, scope.lastFocused)) {
    if (focusElement(scope.lastFocused)) return
  }
  if (!focusElement(getTabbables(container)[0])) focusElement(container)
}

function onFocusIn(event: FocusEvent) {
  const scope = topTrap()
  const target = event.target as Node | null
  if (!scope || !target) return
  if (scope.isAllowed(target)) {
    if (contains(scope.container(), target)) scope.lastFocused = target as HTMLElement
    return
  }
  focusInside(scope)
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key !== 'Tab' || event.defaultPrevented) return
  const scope = topTrap()
  const container = scope?.container()
  if (!scope || !container) return
  const active = getActiveElement()
  // Focus inside a descendant layer (portaled elsewhere) is managed by that layer.
  if (!contains(container, active)) return
  const tabbables = getTabbables(container)
  const first = tabbables[0]
  const last = tabbables[tabbables.length - 1]
  if (!first) {
    event.preventDefault()
    focusElement(container)
  } else if (event.shiftKey && (active === first || active === container)) {
    event.preventDefault()
    focusElement(last)
  } else if (!event.shiftKey && active === last) {
    event.preventDefault()
    focusElement(first)
  }
}

function updateListeners() {
  const shouldListen = trapStack.length > 0
  if (shouldListen === listening) return
  listening = shouldListen
  if (shouldListen) {
    document.addEventListener('focusin', onFocusIn, true)
    document.addEventListener('keydown', onKeyDown)
  } else {
    document.removeEventListener('focusin', onFocusIn, true)
    document.removeEventListener('keydown', onKeyDown)
  }
}

function isFollowing(reference: Node, node: Node) {
  return !!(reference.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING)
}

function getTabbableAfter(anchor: HTMLElement, exclude: HTMLElement) {
  return getTabbables(document.body).find(
    (el) => isFollowing(anchor, el) && !anchor.contains(el) && !exclude.contains(el),
  )
}

function getTabbableBefore(anchor: HTMLElement, exclude: HTMLElement) {
  if (anchor.tabIndex >= 0 && !anchor.hasAttribute('disabled')) return anchor
  return getTabbables(document.body)
    .filter((el) => isFollowing(el, anchor) && !el.contains(anchor) && !exclude.contains(el))
    .pop()
}

function resolveTarget(target: FocusTarget): HTMLElement | boolean | null | undefined {
  if (isRef(target)) return target.value
  if (typeof target === 'function') return target(getLastInteractionType()) ?? undefined
  return target
}

/**
 * Moves focus into a layer, optionally traps it and restores it on close. Traps stack so only
 * the innermost one is enforced; descendant layers and toasts may always receive focus.
 */
export function useFocusScope(options: UseFocusScopeOptions) {
  getLastInteractionType()
  const container = () => unrefElement(options.container)
  const scope: Scope = {
    layer: options.layer?.node,
    container,
    lastFocused: null,
    isAllowed: (target) =>
      contains(container(), target) || !!options.layer?.contains(target) || isExemptTarget(target),
  }

  let previouslyFocused: HTMLElement | null = null
  let activated = false
  let trapping = false

  const setTrapping = (value: boolean) => {
    if (value === trapping) return
    trapping = value
    if (value) pushTrap(scope)
    else trapStack.splice(trapStack.indexOf(scope), 1)
    updateListeners()
  }

  const activate = async (el: HTMLElement) => {
    activated = true
    const active = getActiveElement()
    previouslyFocused = active instanceof HTMLElement && active !== document.body ? active : null
    // Let parents re-render first so template refs passed as `initialFocus` are populated.
    await nextTick()
    if (!activated || !el.isConnected) return
    // A nested layer that opened together with this one (both `defaultOpen`) keeps the focus.
    const current = getActiveElement()
    if (!contains(el, current) && options.layer?.contains(current)) return
    const target = resolveTarget(options.initialFocus?.())
    if (target === false) return
    // The popup may not be positioned yet, so moving focus into it must not scroll the page.
    const focusOptions = { preventScroll: true }
    if (target instanceof HTMLElement && focusElement(target, focusOptions)) return
    if (contains(el, getActiveElement())) return
    if (
      toValue(options.defaultInitialFocus) === 'container' ||
      !focusElement(getTabbables(el)[0], focusOptions)
    ) {
      focusElement(el, focusOptions)
    }
  }

  const deactivate = (el: HTMLElement | undefined) => {
    if (!activated) return
    activated = false
    scope.lastFocused = null
    if (toValue(options.returnFocus) === false) return
    const active = getActiveElement()
    const focusIsOurs =
      !active ||
      active === document.body ||
      contains(el, active) ||
      !!options.layer?.contains(active) ||
      isExemptTarget(active)
    const target = resolveTarget(options.finalFocus?.())
    if (target === false) return
    if (target instanceof HTMLElement) {
      focusElement(target)
      return
    }
    if (!focusIsOurs) return
    if (previouslyFocused?.isConnected) {
      focusElement(previouslyFocused)
      return
    }
    const hadFocus = contains(el, active) || !!options.layer?.contains(active)
    const fallback = hadFocus ? options.fallbackFocus?.() : null
    if (fallback?.isConnected && focusElement(fallback)) return
    // The return target is gone (e.g. its row was deleted): stay inside the trap underneath.
    const parent = topTrap()
    if (parent && (hadFocus || !active || active === document.body)) focusInside(parent)
  }

  watch(
    () => [!!toValue(options.active), container()] as const,
    ([active, el], previous) => {
      setTrapping(active && !!el && !!toValue(options.trapped))
      if (active && el && !activated) activate(el)
      else if (!active) deactivate(el ?? previous?.[1])
    },
    { immediate: true, flush: 'post' },
  )

  watch(
    () => !!toValue(options.trapped),
    (value) => setTrapping(value && activated),
  )

  useEventListener(options.container, 'keydown', (event) => {
    const anchor = unrefElement(options.anchor)
    const el = container()
    if (event.key !== 'Tab' || event.defaultPrevented || !anchor || !el) return
    if (toValue(options.trapped) || !toValue(options.active)) return
    const active = getActiveElement()
    const tabbables = getTabbables(el)
    const atStart = active === el || active === tabbables[0]
    const atEnd = tabbables.length === 0 || active === tabbables[tabbables.length - 1]
    if (event.shiftKey ? !atStart : !atEnd) return
    const next = event.shiftKey ? getTabbableBefore(anchor, el) : getTabbableAfter(anchor, el)
    if (next) {
      event.preventDefault()
      focusElement(next)
    } else if (!event.shiftKey) {
      options.onTabOut?.(event)
    }
  })

  useEventListener(options.anchor, 'keydown', (event) => {
    const el = container()
    if (event.key !== 'Tab' || event.shiftKey || event.defaultPrevented || !el) return
    if (toValue(options.trapped) || !toValue(options.active)) return
    const first = getTabbables(el)[0]
    if (first && focusElement(first)) event.preventDefault()
  })

  onScopeDispose(() => {
    setTrapping(false)
    deactivate(container())
  })

  return { previouslyFocused: () => (activated ? previouslyFocused : null) }
}
