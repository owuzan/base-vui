import { computed, onScopeDispose, type Ref } from 'vue'
import { usePortalKeepMounted } from '../../internal/portal'
import { useForwardElement } from '../../internal/primitive'
import { useTransitionStatus, type TransitionStatus } from '../../internal/transition'
import { dataAttrs, mergeProps, useAnimationFrame } from '../../utils'
import type { Side } from '../../internal/floating'
import { useOptionalSelectPositionerContext, useSelectRootContext } from './context'

export interface SelectScrollArrowProps {
  /** Whether to keep the arrow in the DOM (hidden) while the list cannot scroll that way. */
  keepMounted?: boolean
}

export interface SelectScrollArrowState {
  direction: 'up' | 'down'
  visible: boolean
  side: Side | 'none' | undefined
  transitionStatus: TransitionStatus
}

const SCROLL_STEP = 6

/** Shared behavior of `Select.ScrollUpArrow` and `Select.ScrollDownArrow`. */
export function useScrollArrow(
  direction: 'up' | 'down',
  props: SelectScrollArrowProps,
  attrs: Record<string, unknown>,
  part: string,
) {
  const ctx = useSelectRootContext(part)
  const positioner = useOptionalSelectPositionerContext()
  const portalKeepMounted = usePortalKeepMounted()
  const frame = useAnimationFrame()

  const visible = computed(() => {
    if (!ctx.open.value || ctx.openMethod.value === 'touch') return false
    const { top, max } = ctx.scroll.value
    return direction === 'up' ? top > 0.5 : top < max - 0.5
  })
  const { forwardRef: setElement, element } = useForwardElement()
  const transition = useTransitionStatus(visible, element)
  const rendered = computed(
    () =>
      transition.mounted.value ||
      ((props.keepMounted || portalKeepMounted.value) && ctx.mounted.value),
  )

  function step() {
    const scroller = ctx.scrollerEl.value
    if (!scroller) return
    const before = scroller.scrollTop
    scroller.scrollTop = before + (direction === 'up' ? -SCROLL_STEP : SCROLL_STEP)
    ctx.updateScroll()
    if (scroller.scrollTop !== before) frame.request(step)
    else scrolling = false
  }

  let scrolling = false
  const stop = () => {
    scrolling = false
    frame.cancel()
  }
  onScopeDispose(stop)

  const state = computed<SelectScrollArrowState>(() => ({
    direction,
    visible: visible.value,
    side: positioner?.side.value,
    transitionStatus: transition.transitionStatus.value,
  }))

  const rootProps = computed(() =>
    mergeProps(
      {
        'aria-hidden': 'true',
        hidden: !transition.mounted.value || undefined,
        // Only real pointer movement starts scrolling, not an arrow appearing under a resting
        // pointer (e.g. right after the popup opened over the trigger).
        onPointermove: (event: PointerEvent) => {
          if (event.pointerType === 'touch' || scrolling) return
          if (!event.movementX && !event.movementY) return
          scrolling = true
          frame.request(step)
        },
        onPointerleave: stop,
      },
      dataAttrs({ direction, visible: visible.value, side: state.value.side }),
      transition.transitionAttrs.value,
      attrs,
    ),
  )

  return { rendered, state, rootProps, setElement } as {
    setElement: typeof setElement
    rendered: Ref<boolean>
    state: Ref<SelectScrollArrowState>
    rootProps: Ref<Record<string, unknown>>
  }
}
