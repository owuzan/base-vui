import { onScopeDispose, toValue, watch, type MaybeRefOrGetter } from 'vue'
import { unrefElement, type MaybeElementRef } from './dom'
import { isClient } from './ssr'

type Target = EventTarget | MaybeElementRef | null | undefined

/** Adds an event listener that follows a reactive target and is removed on scope dispose. */
export function useEventListener<K extends keyof DocumentEventMap>(
  target: MaybeRefOrGetter<Document | null | undefined>,
  type: K,
  handler: (event: DocumentEventMap[K]) => void,
  options?: boolean | AddEventListenerOptions,
): () => void
export function useEventListener<K extends keyof WindowEventMap>(
  target: MaybeRefOrGetter<Window | null | undefined>,
  type: K,
  handler: (event: WindowEventMap[K]) => void,
  options?: boolean | AddEventListenerOptions,
): () => void
export function useEventListener<K extends keyof HTMLElementEventMap>(
  target: MaybeRefOrGetter<Target>,
  type: K,
  handler: (event: HTMLElementEventMap[K]) => void,
  options?: boolean | AddEventListenerOptions,
): () => void
export function useEventListener(
  target: MaybeRefOrGetter<Target>,
  type: string,
  handler: (event: Event) => void,
  options?: boolean | AddEventListenerOptions,
): () => void {
  if (!isClient) return () => {}
  let cleanup: (() => void) | undefined

  const stopWatch = watch(
    () => {
      const value = toValue(target)
      if (value && typeof (value as EventTarget).addEventListener === 'function') {
        return value as EventTarget
      }
      return unrefElement(value as MaybeElementRef)
    },
    (el) => {
      cleanup?.()
      cleanup = undefined
      if (!el) return
      el.addEventListener(type, handler, options)
      cleanup = () => el.removeEventListener(type, handler, options)
    },
    { immediate: true, flush: 'post' },
  )

  const stop = () => {
    stopWatch()
    cleanup?.()
    cleanup = undefined
  }
  onScopeDispose(stop, true)
  return stop
}
