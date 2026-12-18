import { shallowRef, watch, type ComponentPublicInstance, type Ref, type ShallowRef } from 'vue'

type RefValue = Element | ComponentPublicInstance | null

/** The DOM element behind a template ref value (an element or a component instance). */
export function resolveElement<T extends Element = HTMLElement>(value: RefValue): T | null {
  const el = value instanceof Element ? value : ((value?.$el as Element | undefined) ?? null)
  return el instanceof Element && el.nodeType === 1 ? (el as T) : null
}

export interface ForwardElement<T extends HTMLElement = HTMLElement> {
  /** Function ref to put on the part's root (`<Primitive :ref="forwardRef">`). */
  forwardRef: (value: RefValue) => void
  /** The rendered DOM element, also when rendering through `as` components or `asChild`. */
  element: ShallowRef<T | null>
}

/** `sync` receives the element too, e.g. a `popupEl` ref owned by the Root context. */
export function useForwardElement<T extends HTMLElement = HTMLElement>(
  sync?: Ref<HTMLElement | null>,
): ForwardElement<T> {
  const element = shallowRef(null) as ShallowRef<T | null>
  const forwardRef = (value: RefValue) => {
    element.value = resolveElement<T>(value)
  }
  if (sync) watch(element, (el) => (sync.value = el), { immediate: true })
  return { forwardRef, element }
}
