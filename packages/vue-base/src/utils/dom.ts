import { toValue, type ComponentPublicInstance, type MaybeRefOrGetter } from 'vue'

export type MaybeElement = Element | ComponentPublicInstance | null | undefined
export type MaybeElementRef = MaybeRefOrGetter<MaybeElement>

/** Resolves an element, component instance (`$el`), ref or getter to a DOM element. */
export function unrefElement(target: MaybeElementRef): HTMLElement | undefined {
  const value = toValue(target)
  if (!value) return undefined
  const el = value instanceof Element ? value : (value as ComponentPublicInstance).$el
  return el instanceof HTMLElement || el instanceof SVGElement ? (el as HTMLElement) : undefined
}

export function contains(parent: Element | null | undefined, child: Node | null | undefined) {
  return !!parent && !!child && (parent === child || parent.contains(child))
}

export function getActiveElement(doc: Document = document): Element | null {
  let active = doc.activeElement
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement
  return active
}

const TABBABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'audio[controls]',
  'video[controls]',
  'summary',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]',
].join(',')

function isVisible(el: HTMLElement) {
  if (typeof el.checkVisibility === 'function')
    return el.checkVisibility({ visibilityProperty: true })
  return el.getClientRects().length > 0
}

/** Focusable elements inside `container` that are reachable with Tab, in tab order. */
export function getTabbables(container: Element | null | undefined): HTMLElement[] {
  if (!container) return []
  const candidates = Array.from(container.querySelectorAll<HTMLElement>(TABBABLE_SELECTOR)).filter(
    (el) => el.tabIndex >= 0 && !el.closest('[inert]') && isVisible(el),
  )
  const positive = candidates
    .filter((el) => el.tabIndex > 0)
    .sort((a, b) => a.tabIndex - b.tabIndex)
  return [...positive, ...candidates.filter((el) => el.tabIndex === 0)]
}

export function focusElement(el: HTMLElement | null | undefined, options?: FocusOptions) {
  if (!el || typeof el.focus !== 'function') return false
  el.focus(options)
  return getActiveElement(el.ownerDocument) === el
}

export type InteractionType = 'mouse' | 'touch' | 'pen' | 'keyboard'

let lastInteraction: InteractionType | undefined
let tracking = false

/** The last input modality the user interacted with (used by `initialFocus` callbacks). */
export function getLastInteractionType(): InteractionType | undefined {
  if (!tracking && typeof document !== 'undefined') {
    tracking = true
    document.addEventListener(
      'pointerdown',
      (e) => (lastInteraction = (e.pointerType || 'mouse') as InteractionType),
      true,
    )
    document.addEventListener('keydown', () => (lastInteraction = 'keyboard'), true)
  }
  return lastInteraction
}
