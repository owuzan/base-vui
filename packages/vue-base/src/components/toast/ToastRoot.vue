<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useAttrs, watch } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { useTransitionStatus, type TransitionStatus } from '../../internal/transition'
import { contains, dataAttrs, getActiveElement, mergeProps, useAnimationFrame } from '../../utils'
import {
  provideToastRootContext,
  useToastProviderContext,
  type ToastSwipeDirection,
} from './context'
import type { ToastObject } from './store'
import {
  applyDirectionalDamping,
  getDismissDirection,
  getDisplacement,
  getElementTransform,
  shouldCancelReverseSwipe,
  updateSwipeCancelBaseline,
} from './swipe'

export interface ToastRootProps extends PrimitiveProps {
  /** The toast to render, from `useToastManager().toasts`. */
  toast: ToastObject
  /** Direction(s) the toast can be swiped to dismiss it. Anchored toasts cannot be swiped. */
  swipeDirection?: ToastSwipeDirection | ToastSwipeDirection[]
}

export interface ToastRootState {
  transitionStatus: TransitionStatus
  expanded: boolean
  limited: boolean
  type: string | undefined
  swiping: boolean
  swipeDirection: ToastSwipeDirection | undefined
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ToastRootProps>(), {
  as: 'div',
  swipeDirection: () => ['down', 'right'],
})
defineSlots<{ default?: (state: ToastRootState) => unknown }>()

const SWIPE_THRESHOLD = 40
const MIN_DRAG_THRESHOLD = 1
const SWIPE_IGNORE_SELECTOR =
  'button,a,input,textarea,[role="button"],[data-base-ui-swipe-ignore],[data-swipe-ignore]'

const attrs = useAttrs()
const ctx = useToastProviderContext('Root')
const { store } = ctx
const { forwardRef, element } = useForwardElement()

const id = () => props.toast.id
const close = () => store.close(id())
const isEnding = computed(() => props.toast.transitionStatus === 'ending')
const layout = computed(
  () => ctx.layout.value.get(id()) ?? { domIndex: 0, visibleIndex: 0, offsetY: 0 },
)
const visibleIndex = computed(() => layout.value.visibleIndex)

const open = ref(false)
const { transitionStatus, transitionAttrs } = useTransitionStatus(open, element, {
  onComplete: (value) => {
    if (!value && isEnding.value) store.remove(id())
  },
})

const measureFrame = useAnimationFrame()
function recalculateHeight() {
  const el = element.value
  if (!el) return
  const previous = el.style.height
  el.style.height = 'auto'
  const height = el.offsetHeight
  el.style.height = previous
  store.setHeight(id(), height)
}
const requestHeight = () => measureFrame.request(recalculateHeight)

const directions = computed<ToastSwipeDirection[]>(() => {
  if (props.toast.positionerProps?.anchor !== undefined) return []
  return Array.isArray(props.swipeDirection) ? props.swipeDirection : [props.swipeDirection]
})
const swipeEnabled = computed(() => directions.value.length > 0)

const swiping = ref(false)
const realSwipe = ref(false)
const lockedDirection = ref<'horizontal' | 'vertical' | null>(null)
const currentDirection = ref<ToastSwipeDirection>()
const dragOffset = ref({ x: 0, y: 0 })
const initialTransform = ref({ x: 0, y: 0, scale: 1 })
let dragStart = { x: 0, y: 0 }
let cancelBaseline = { x: 0, y: 0 }
let intendedDirection: ToastSwipeDirection | undefined
let maxDisplacement = 0
let cancelledSwipe = false
let firstMove = false
let activePointerId: number | null = null
let dragAbort: AbortController | null = null

function initialize() {
  if (isEnding.value) {
    store.remove(id())
    return
  }
  currentDirection.value = undefined
  initialTransform.value = { x: 0, y: 0, scale: 1 }
  dragOffset.value = { x: 0, y: 0 }
  store.mount(id(), () => element.value)
  open.value = true
  recalculateHeight()
}

let resizeObserver: ResizeObserver | undefined
onMounted(() => {
  initialize()
  const el = element.value
  if (!el) return
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(requestHeight)
    resizeObserver.observe(el)
  }
  // A non-passive listener is the only way to stop native scrolling while swiping on iOS.
  el.addEventListener('touchmove', onTouchmove, { passive: false })
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  element.value?.removeEventListener('touchmove', onTouchmove)
  dragAbort?.abort()
  store.unmount(id())
  if (isEnding.value) store.remove(id())
})

// Re-adding an ending toast with the same id (or reusing this instance for another toast) starts
// a new lifecycle on the retained component.
watch(
  () => [props.toast.id, props.toast.transitionStatus] as const,
  ([nextId, status], [previousId]) => {
    if (status === 'starting' || nextId !== previousId) initialize()
    else if (status === 'ending') open.value = false
  },
)

function onTouchmove(event: TouchEvent) {
  if (activePointerId === null || !contains(element.value, event.target as Node | null)) return
  event.preventDefault()
}

function endSwipe(event: PointerEvent) {
  if (event.pointerId !== activePointerId) return
  activePointerId = null
  dragAbort?.abort()
  dragAbort = null
  swiping.value = false
  realSwipe.value = false
  lockedDirection.value = null

  const initial = initialTransform.value
  const deltaX = dragOffset.value.x - initial.x
  const deltaY = dragOffset.value.y - initial.y
  const direction =
    event.type === 'pointercancel' || cancelledSwipe
      ? undefined
      : getDismissDirection(directions.value, deltaX, deltaY, SWIPE_THRESHOLD)

  if (direction) {
    currentDirection.value = direction
    close()
  } else {
    dragOffset.value = { x: initial.x, y: initial.y }
    currentDirection.value = undefined
  }
}

function onPointerdown(event: PointerEvent) {
  if (!swipeEnabled.value || event.button !== 0) return
  if (event.pointerType === 'touch') store.touchPaused.value = true
  const target = event.target as Element | null
  if (target?.closest(SWIPE_IGNORE_SELECTOR)) return

  const el = event.currentTarget as HTMLElement
  cancelledSwipe = false
  intendedDirection = undefined
  maxDisplacement = 0
  activePointerId = event.pointerId
  dragStart = { x: event.clientX, y: event.clientY }
  cancelBaseline = dragStart
  const transform = getElementTransform(el)
  initialTransform.value = transform
  dragOffset.value = { x: transform.x, y: transform.y }
  store.hovering.value = true
  swiping.value = true
  realSwipe.value = false
  lockedDirection.value = null
  firstMove = true

  dragAbort?.abort()
  dragAbort = new AbortController()
  const doc = el.ownerDocument
  doc.addEventListener('pointerup', endSwipe, { signal: dragAbort.signal })
  doc.addEventListener('pointercancel', endSwipe, { signal: dragAbort.signal })
  try {
    el.setPointerCapture(event.pointerId)
  } catch {
    // Synthetic or already released pointers cannot be captured.
  }
}

function onPointermove(event: PointerEvent) {
  if (event.pointerId !== activePointerId) return
  event.preventDefault()
  if (firstMove) {
    // The first move re-bases the gesture to absorb the pointerdown → pointermove delay on iOS.
    dragStart = { x: event.clientX, y: event.clientY }
    firstMove = false
  }
  const { clientX, clientY, movementX, movementY } = event
  cancelBaseline = updateSwipeCancelBaseline(
    cancelBaseline,
    { x: clientX, y: clientY },
    { x: movementX, y: movementY },
  )
  const deltaX = clientX - dragStart.x
  const deltaY = clientY - dragStart.y
  const dirs = directions.value
  const hasHorizontal = dirs.includes('left') || dirs.includes('right')
  const hasVertical = dirs.includes('up') || dirs.includes('down')
  let locked = lockedDirection.value

  if (!realSwipe.value && Math.hypot(deltaX, deltaY) >= MIN_DRAG_THRESHOLD) {
    realSwipe.value = true
    if (hasHorizontal && hasVertical) {
      locked = Math.abs(deltaX) > Math.abs(deltaY) ? 'horizontal' : 'vertical'
      lockedDirection.value = locked
    }
  }

  if (!intendedDirection) {
    let candidate: ToastSwipeDirection | undefined
    if (locked === 'vertical') {
      if (deltaY !== 0) candidate = deltaY > 0 ? 'down' : 'up'
    } else if (locked === 'horizontal') {
      if (deltaX !== 0) candidate = deltaX > 0 ? 'right' : 'left'
    } else if (Math.abs(deltaX) >= Math.abs(deltaY)) {
      candidate = deltaX > 0 ? 'right' : 'left'
    } else {
      candidate = deltaY > 0 ? 'down' : 'up'
    }
    if (candidate && dirs.includes(candidate)) {
      intendedDirection = candidate
      maxDisplacement = getDisplacement(candidate, deltaX, deltaY)
      currentDirection.value = candidate
    }
  } else {
    const displacement = getDisplacement(
      intendedDirection,
      clientX - cancelBaseline.x,
      clientY - cancelBaseline.y,
    )
    if (displacement > SWIPE_THRESHOLD) {
      cancelledSwipe = false
      currentDirection.value = intendedDirection
    } else if (shouldCancelReverseSwipe(dirs, maxDisplacement, displacement)) {
      cancelledSwipe = true
    }
  }

  const damped = applyDirectionalDamping(deltaX, deltaY, dirs)
  dragOffset.value = {
    x: initialTransform.value.x + (locked !== 'vertical' && hasHorizontal ? damped.x : 0),
    y: initialTransform.value.y + (locked !== 'horizontal' && hasVertical ? damped.y : 0),
  }
}

function onKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape' || event.defaultPrevented || isEnding.value) return
  if (!contains(element.value, getActiveElement())) return
  // Handled here so Escape inside a toast never reaches (and dismisses) an open layer.
  event.preventDefault()
  close()
}

const titleId = ref<string>()
const descriptionId = ref<string>()

provideToastRootContext({
  toast: () => props.toast,
  visibleIndex,
  expanded: ctx.expanded,
  titleId,
  descriptionId,
  close,
  recalculateHeight: requestHeight,
})

const state = computed<ToastRootState>(() => ({
  transitionStatus: transitionStatus.value,
  expanded: ctx.expanded.value,
  limited: !!props.toast.limited,
  type: props.toast.type,
  swiping: swiping.value,
  swipeDirection: currentDirection.value,
}))

const rootProps = computed(() => {
  const highPriority = props.toast.priority === 'high'
  const initial = initialTransform.value
  const offset = dragOffset.value
  const height = props.toast.height
  return mergeProps(
    {
      role: highPriority ? 'alertdialog' : 'dialog',
      'aria-modal': 'false',
      'aria-labelledby': titleId.value,
      'aria-describedby': descriptionId.value,
      // High priority toasts are announced by the viewport's alert region instead.
      'aria-hidden': highPriority && !store.focused.value ? 'true' : undefined,
      inert: props.toast.limited ? '' : undefined,
      tabindex: 0,
      style: {
        transition: swiping.value ? 'none' : undefined,
        transform: swiping.value
          ? `translateX(${offset.x}px) translateY(${offset.y}px) scale(${initial.scale})`
          : undefined,
        '--toast-index': isEnding.value ? layout.value.domIndex : layout.value.visibleIndex,
        '--toast-offset-y': `${layout.value.offsetY}px`,
        '--toast-height': height ? `${height}px` : undefined,
        '--toast-swipe-movement-x': `${offset.x - initial.x}px`,
        '--toast-swipe-movement-y': `${offset.y - initial.y}px`,
      },
      onPointerdown,
      onPointermove,
      onPointerup: endSwipe,
      onPointercancel: endSwipe,
      onKeydown,
    },
    transitionAttrs.value,
    dataAttrs({
      expanded: state.value.expanded,
      limited: state.value.limited,
      type: state.value.type,
      swiping: state.value.swiping,
      swipeDirection: state.value.swipeDirection,
    }),
    attrs,
  )
})
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
