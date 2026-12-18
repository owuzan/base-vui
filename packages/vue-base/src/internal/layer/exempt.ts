import { onScopeDispose, shallowReactive, watch } from 'vue'
import { unrefElement, type MaybeElementRef } from '../../utils/dom'

export const TOAST_VIEWPORT_ATTRIBUTE = 'data-base-ui-toast-viewport'

const registered = shallowReactive(new Set<Element>())

/** Elements that never count as outside presses and are never hidden or made inert. */
export function getExemptElements(doc: Document = document): Element[] {
  const fromAttribute = Array.from(doc.querySelectorAll(`[${TOAST_VIEWPORT_ATTRIBUTE}]`))
  return [...new Set([...fromAttribute, ...registered])]
}

export function isExemptTarget(target: Node | null | undefined): boolean {
  if (!target) return false
  const el = target instanceof Element ? target : target.parentElement
  if (el?.closest(`[${TOAST_VIEWPORT_ATTRIBUTE}]`)) return true
  for (const exempt of registered) if (exempt.contains(target)) return true
  return false
}

/** Registers an element (e.g. a toast viewport) as exempt from layer dismissal and hiding. */
export function useLayerExemption(target: MaybeElementRef) {
  watch(
    () => unrefElement(target),
    (el, _, onCleanup) => {
      if (!el) return
      registered.add(el)
      onCleanup(() => registered.delete(el))
    },
    { immediate: true, flush: 'post' },
  )
  onScopeDispose(() => {
    const el = unrefElement(target)
    if (el) registered.delete(el)
  })
}
