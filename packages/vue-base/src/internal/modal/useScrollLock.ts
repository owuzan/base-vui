import { onScopeDispose, toValue, watch, type MaybeRefOrGetter } from 'vue'
import { isClient } from '../../utils/ssr'

let lockCount = 0
let restore: (() => void) | undefined

function lock() {
  if (lockCount++ > 0) return
  const html = document.documentElement
  const body = document.body
  const scrollbarWidth = window.innerWidth - html.clientWidth
  const previous = {
    htmlOverflow: html.style.overflow,
    bodyPaddingRight: body.style.paddingRight,
    scrollbarGutter: html.style.scrollbarGutter,
  }
  const bodyPadding = parseFloat(getComputedStyle(body).paddingRight) || 0
  html.style.overflow = 'hidden'
  html.setAttribute('data-base-ui-scroll-locked', '')
  if (scrollbarWidth > 0) body.style.paddingRight = `${bodyPadding + scrollbarWidth}px`
  restore = () => {
    html.style.overflow = previous.htmlOverflow
    html.style.scrollbarGutter = previous.scrollbarGutter
    body.style.paddingRight = previous.bodyPaddingRight
    html.removeAttribute('data-base-ui-scroll-locked')
  }
}

function unlock() {
  if (lockCount === 0 || --lockCount > 0) return
  restore?.()
  restore = undefined
}

/** Locks document scrolling while `active` is true. Reference counted across all callers. */
export function useScrollLock(active: MaybeRefOrGetter<boolean>) {
  if (!isClient) return
  let locked = false
  const set = (value: boolean) => {
    if (value === locked) return
    locked = value
    if (value) lock()
    else unlock()
  }
  watch(() => !!toValue(active), set, { immediate: true })
  onScopeDispose(() => set(false))
}

export function isScrollLocked() {
  return lockCount > 0
}
