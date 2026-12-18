import {
  computed,
  nextTick,
  onScopeDispose,
  ref,
  toValue,
  watch,
  type ComputedRef,
  type MaybeRefOrGetter,
  type Ref,
} from 'vue'
import { unrefElement, type MaybeElementRef } from '../../utils/dom'
import { waitForAnimations } from './animations'

export type TransitionStatus = 'starting' | 'ending' | 'idle' | undefined

export interface UseTransitionStatusOptions {
  /** Called once the open/close transition has fully finished (`openChangeComplete`). */
  onComplete?: (open: boolean) => void
  /** When it returns `true` at the end of the exit, the element stays mounted until `unmount()`. */
  preventUnmount?: () => boolean
}

export interface TransitionStatusApi {
  /** Whether the element should be in the DOM (true while open or while the exit runs). */
  mounted: Ref<boolean>
  transitionStatus: Ref<TransitionStatus>
  /** `data-starting-style` / `data-ending-style` attributes to spread on the element. */
  transitionAttrs: ComputedRef<Record<string, string | undefined>>
  /** Ends a closing phase right away: unmounts and reports completion. No-op while open. */
  unmount: () => void
}

/**
 * Base UI transitions: `data-starting-style` for the first open frame, and `data-ending-style`
 * while closing until `element.getAnimations()` finish, then unmount.
 */
export function useTransitionStatus(
  open: MaybeRefOrGetter<boolean>,
  element: MaybeElementRef,
  options: UseTransitionStatusOptions = {},
): TransitionStatusApi {
  const initiallyOpen = !!toValue(open)
  const mounted = ref(initiallyOpen)
  const transitionStatus = ref<TransitionStatus>(initiallyOpen ? 'idle' : undefined)
  let token = 0
  let frame: number | undefined

  const cancelFrame = () => {
    if (frame !== undefined) cancelAnimationFrame(frame)
    frame = undefined
  }

  watch(
    () => !!toValue(open),
    async (isOpen) => {
      const current = ++token
      cancelFrame()
      if (isOpen) {
        mounted.value = true
        transitionStatus.value = 'starting'
        await nextTick()
        if (current !== token) return
        frame = requestAnimationFrame(() => {
          frame = undefined
          if (current !== token) return
          const el = unrefElement(element)
          // Resolve styles with the starting attribute applied before removing it.
          if (el) getComputedStyle(el).getPropertyValue('opacity')
          transitionStatus.value = 'idle'
          waitForAnimations(el).then(() => {
            if (current === token) options.onComplete?.(true)
          })
        })
      } else {
        if (!mounted.value) return
        transitionStatus.value = 'ending'
        await nextTick()
        if (current !== token) return
        await waitForAnimations(unrefElement(element))
        if (current !== token || options.preventUnmount?.()) return
        unmount()
      }
    },
  )

  onScopeDispose(() => {
    token++
    cancelFrame()
  })

  function unmount() {
    if (toValue(open) || !mounted.value) return
    token++
    mounted.value = false
    transitionStatus.value = undefined
    options.onComplete?.(false)
  }

  return {
    mounted,
    transitionStatus,
    unmount,
    transitionAttrs: computed(() => ({
      'data-starting-style': transitionStatus.value === 'starting' ? '' : undefined,
      'data-ending-style': transitionStatus.value === 'ending' ? '' : undefined,
    })),
  }
}

/** Calls `onComplete(open)` once animations finish, for always-mounted parts. */
export function useOpenChangeComplete(
  open: MaybeRefOrGetter<boolean>,
  element: MaybeElementRef,
  onComplete: (open: boolean) => void,
) {
  let token = 0
  watch(
    () => !!toValue(open),
    async (isOpen) => {
      const current = ++token
      await nextTick()
      await waitForAnimations(unrefElement(element))
      if (current === token) onComplete(isOpen)
    },
  )
  onScopeDispose(() => token++)
}
