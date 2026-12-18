import { onScopeDispose } from 'vue'
import { isClient } from './ssr'

export interface Timeout {
  start: (delay: number, fn: () => void) => void
  clear: () => void
  isStarted: () => boolean
}

/** A single restartable timeout, cleared automatically on scope dispose. */
export function useTimeout(): Timeout {
  let id: ReturnType<typeof setTimeout> | undefined
  const clear = () => {
    if (id !== undefined) clearTimeout(id)
    id = undefined
  }
  const start = (delay: number, fn: () => void) => {
    clear()
    id = setTimeout(() => {
      id = undefined
      fn()
    }, delay)
  }
  onScopeDispose(clear, true)
  return { start, clear, isStarted: () => id !== undefined }
}

export interface AnimationFrame {
  request: (fn: () => void) => void
  cancel: () => void
}

/** A single restartable animation frame request, cancelled automatically on scope dispose. */
export function useAnimationFrame(): AnimationFrame {
  let id: number | undefined
  const cancel = () => {
    if (id !== undefined) cancelAnimationFrame(id)
    id = undefined
  }
  const request = (fn: () => void) => {
    if (!isClient) return
    cancel()
    id = requestAnimationFrame(() => {
      id = undefined
      fn()
    })
  }
  onScopeDispose(cancel, true)
  return { request, cancel }
}
