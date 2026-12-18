<script setup lang="ts">
import { computed, onScopeDispose, ref, useAttrs, watch } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps, openState, useId } from '../../utils'
import type { DialogOpenChangeReason } from '../dialog/context'
import { getDisplacement, getElementTransform } from '../toast/swipe'
import {
  useDrawerRootContext,
  useOptionalDrawerProviderContext,
  type DrawerSwipeDirection,
} from './context'

export interface DrawerSwipeAreaProps extends PrimitiveProps {
  id?: string
  /** Swipe direction that opens the drawer. Defaults to the opposite of `Root` `swipeDirection`. */
  swipeDirection?: DrawerSwipeDirection
  disabled?: boolean
}

export interface DrawerSwipeAreaState {
  open: boolean
  swiping: boolean
  swipeDirection: DrawerSwipeDirection
  disabled: boolean
}

interface Sample {
  x: number
  y: number
  time: number
}

interface Gesture {
  /** `null` for touch input, which is tracked with touch events. */
  pointerId: number | null
  startX: number
  startY: number
  startEvent: Event
  direction: DrawerSwipeDirection | undefined
  deltaX: number
  deltaY: number
  sample: Sample | null
  stationary: boolean
  velocity: { x: number; y: number }
  openedBySwipe: boolean
  closedOffset: number | null
}

const DEFAULT_SWIPE_OPEN_RATIO = 0.5
const MIN_SWIPE_START_DISTANCE = 1
const VELOCITY_THRESHOLD = 0.1
const FALLBACK_SWIPE_OPEN_THRESHOLD = 40
const MIN_RELEASE_VELOCITY_DURATION = 4
const MAX_RELEASE_VELOCITY_AGE = 80
const MIN_VELOCITY_SAMPLE_DISTANCE = 1
const IGNORE_SELECTOR = 'button,a,input,select,textarea,label,[role="button"]'

const opposite: Record<DrawerSwipeDirection, DrawerSwipeDirection> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<DrawerSwipeAreaProps>(), { as: 'div' })
defineSlots<{ default?: (state: DrawerSwipeAreaState) => unknown }>()

const attrs = useAttrs()
const ctx = useDrawerRootContext('SwipeArea')
const provider = useOptionalDrawerProviderContext()
const dialog = ctx.dialog
const id = useId(() => props.id, 'drawer-swipe-area')
const { forwardRef, element } = useForwardElement()

watch(
  id,
  (value, _, onCleanup) => {
    const entry = { element: () => element.value, payload: () => undefined }
    dialog.store.triggers.set(value, entry)
    onCleanup(() => {
      if (dialog.store.triggers.get(value) === entry) dialog.store.triggers.delete(value)
    })
  },
  { immediate: true },
)

const swiping = ref(false)
const direction = computed(() => props.swipeDirection ?? opposite[ctx.swipeDirection.value])
const horizontal = computed(() => direction.value === 'left' || direction.value === 'right')
const enabled = computed(() => !props.disabled && (!dialog.open.value || swiping.value))
let gesture: Gesture | null = null
let releaseGuardCleanup = () => {}

function damp(delta: number, negative: DrawerSwipeDirection, positive: DrawerSwipeDirection) {
  const allowed = delta < 0 ? negative : positive
  return delta !== 0 && allowed !== direction.value
    ? Math.sign(delta) * Math.abs(delta) ** 0.5
    : delta
}

function popupSize(popup: HTMLElement | null) {
  if (!popup) return null
  const size = horizontal.value ? popup.offsetWidth : popup.offsetHeight
  return size > 0 ? size : null
}

function resolveClosedOffset(popup: HTMLElement) {
  const size = popupSize(popup)
  if (size === null) return null
  const transform = getElementTransform(popup)
  const offset = horizontal.value ? transform.x : transform.y
  return Number.isFinite(offset) && Math.abs(offset) > 0.5 ? Math.min(size, Math.abs(offset)) : size
}

function applyMovement() {
  const g = gesture
  const popup = dialog.popupElement.value
  if (!g || !popup || !dialog.open.value || !dialog.mounted.value) return
  g.closedOffset ??= resolveClosedOffset(popup)
  const closedOffset = g.closedOffset
  if (closedOffset === null) return
  const displacement = Math.max(0, getDisplacement(direction.value, g.deltaX, g.deltaY))
  const damped =
    displacement > closedOffset
      ? closedOffset + Math.sqrt(displacement - closedOffset)
      : displacement
  const dismiss = opposite[direction.value]
  const movement = (closedOffset - damped) * (dismiss === 'left' || dismiss === 'up' ? -1 : 1)
  const openProgress = Math.min(1, Math.max(0, displacement / closedOffset))
  ctx.movement.value = horizontal.value ? { x: movement, y: 0 } : { x: 0, y: movement }
  ctx.swipeAreaProgress.value = openProgress
  provider?.setVisualState({
    swipeProgress: openProgress,
    frontmostHeight: openProgress > 0 ? ctx.frontmostHeight.value : 0,
  })
}

watch([dialog.popupElement, dialog.mounted], () => applyMovement(), { flush: 'post' })

function clearMovement() {
  if (ctx.swipeAreaProgress.value === null) return
  ctx.movement.value = { x: 0, y: 0 }
  ctx.swipeAreaProgress.value = null
}

// The release that ends a swipe-open gesture is followed by a click that must not count as an
// outside press of the drawer it just opened; the next deliberate press re-enables dismissal.
// Window capture runs before the document-level outside-press check, so that press still dismisses.
function guardReleaseClick() {
  releaseGuardCleanup()
  const restore = (event?: Event) => {
    if (event?.type === 'click' && (event as MouseEvent).detail !== 0) return
    releaseGuardCleanup = () => {}
    window.removeEventListener('pointerdown', restore, true)
    window.removeEventListener('click', restore, true)
    dialog.outsidePressEnabled.value = true
  }
  releaseGuardCleanup = restore
  window.addEventListener('pointerdown', restore, true)
  window.addEventListener('click', restore, true)
}

function recordSample(g: Gesture, x: number, y: number, time: number) {
  const last = g.sample
  if (last && time > last.time) {
    const stationary =
      Math.abs(x - last.x) < MIN_VELOCITY_SAMPLE_DISTANCE &&
      Math.abs(y - last.y) < MIN_VELOCITY_SAMPLE_DISTANCE
    const skip = stationary && !g.stationary
    g.stationary = stationary
    if (skip) return
    const duration = Math.max(time - last.time, MIN_RELEASE_VELOCITY_DURATION)
    g.velocity = { x: (x - last.x) / duration, y: (y - last.y) / duration }
  }
  g.sample = { x, y, time }
}

function releaseVelocity(g: Gesture, time: number) {
  let { x, y } = g.velocity
  const last = g.sample
  if (last && time >= last.time) {
    const age = time - last.time
    if (age <= MAX_RELEASE_VELOCITY_AGE) {
      const duration = Math.max(age, MIN_RELEASE_VELOCITY_DURATION)
      const dx = g.deltaX - last.x
      const dy = g.deltaY - last.y
      if (Math.abs(dx) >= MIN_VELOCITY_SAMPLE_DISTANCE) x = dx / duration
      if (Math.abs(dy) >= MIN_VELOCITY_SAMPLE_DISTANCE) y = dy / duration
    } else {
      x = 0
      y = 0
    }
  }
  return { x, y }
}

function setDrawerOpen(open: boolean, event: Event) {
  if (open && gesture) {
    gesture.openedBySwipe = true
    ctx.swipeDismissed.value = false
  }
  dialog.setOpen(open, { reason: 'swipe' as DialogOpenChangeReason, event, triggerId: id.value })
}

function start(x: number, y: number, event: Event, pointerId: number | null) {
  if (!enabled.value || gesture) return false
  if ((event.target as Element | null)?.closest?.(IGNORE_SELECTOR)) return false
  releaseGuardCleanup()
  dialog.outsidePressEnabled.value = false
  gesture = {
    pointerId,
    startX: x,
    startY: y,
    startEvent: event,
    direction: undefined,
    deltaX: 0,
    deltaY: 0,
    sample: null,
    stationary: false,
    velocity: { x: 0, y: 0 },
    openedBySwipe: false,
    closedOffset: null,
  }
  recordSample(gesture, 0, 0, event.timeStamp)
  swiping.value = true
  return true
}

function move(x: number, y: number, event: Event) {
  const g = gesture
  if (!g) return
  const rawX = x - g.startX
  const rawY = y - g.startY
  if (!g.direction) {
    const candidate: DrawerSwipeDirection =
      Math.abs(rawX) >= Math.abs(rawY) ? (rawX > 0 ? 'right' : 'left') : rawY > 0 ? 'down' : 'up'
    if (candidate === direction.value) g.direction = candidate
  }
  g.deltaX = horizontal.value ? damp(rawX, 'left', 'right') : 0
  g.deltaY = horizontal.value ? 0 : damp(rawY, 'up', 'down')
  recordSample(g, g.deltaX, g.deltaY, event.timeStamp)
  if (g.direction !== direction.value) return
  if (!g.openedBySwipe) {
    if (getDisplacement(direction.value, g.deltaX, g.deltaY) < MIN_SWIPE_START_DISTANCE) return
    if (!dialog.open.value) setDrawerOpen(true, g.startEvent)
  }
  applyMovement()
}

function end(event: Event) {
  const g = gesture
  if (!g) return
  const displacement = getDisplacement(direction.value, g.deltaX, g.deltaY)
  const velocity = releaseVelocity(g, event.timeStamp)
  const size = popupSize(dialog.popupElement.value)
  const threshold = size === null ? FALLBACK_SWIPE_OPEN_THRESHOLD : size * DEFAULT_SWIPE_OPEN_RATIO
  const shouldOpen =
    g.direction === direction.value &&
    (displacement >= threshold ||
      getDisplacement(direction.value, velocity.x, velocity.y) >= VELOCITY_THRESHOLD) &&
    !props.disabled
  if (shouldOpen ? !dialog.open.value : g.openedBySwipe && dialog.open.value) {
    setDrawerOpen(shouldOpen, event)
  }
  finish()
}

function stopListening() {
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
  window.removeEventListener('pointercancel', onPointerCancel)
}

function finish() {
  stopListening()
  gesture = null
  swiping.value = false
  guardReleaseClick()
  clearMovement()
}

watch(enabled, (value) => {
  if (!value && gesture) finish()
})

onScopeDispose(() => {
  stopListening()
  gesture = null
  releaseGuardCleanup()
  dialog.outsidePressEnabled.value = true
  clearMovement()
})

function onPointerDown(event: PointerEvent) {
  if (event.pointerType === 'touch') return
  if (event.button === 0 && start(event.clientX, event.clientY, event, event.pointerId)) {
    try {
      element.value?.setPointerCapture(event.pointerId)
    } catch {
      // Synthetic or already released pointers cannot be captured.
    }
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerCancel)
  }
  // Keep native text selection and drag gestures from competing with the swipe.
  if (event.cancelable) event.preventDefault()
}

function onPointerMove(event: PointerEvent) {
  if (event.pointerId !== gesture?.pointerId) return
  if (event.cancelable) event.preventDefault()
  move(event.clientX, event.clientY, event)
}

function onPointerUp(event: PointerEvent) {
  if (event.pointerId === gesture?.pointerId) end(event)
}

function onPointerCancel(event: PointerEvent) {
  if (event.pointerId === gesture?.pointerId) finish()
}

function onTouchStart(event: TouchEvent) {
  const touch = event.touches[0]
  if (touch && event.touches.length === 1) start(touch.clientX, touch.clientY, event, null)
}

function onTouchMove(event: TouchEvent) {
  const touch = event.touches[0]
  if (touch && gesture && gesture.pointerId === null) move(touch.clientX, touch.clientY, event)
}

function onTouchEnd(event: TouchEvent) {
  if (gesture && gesture.pointerId === null) end(event)
}

function onTouchCancel() {
  if (gesture && gesture.pointerId === null) finish()
}

const state = computed<DrawerSwipeAreaState>(() => ({
  open: dialog.open.value,
  swiping: swiping.value,
  swipeDirection: direction.value,
  disabled: !!props.disabled,
}))

const rootProps = computed(() =>
  mergeProps(
    {
      id: id.value,
      role: 'presentation',
      'aria-hidden': 'true',
      style: {
        pointerEvents: enabled.value ? undefined : 'none',
        touchAction: horizontal.value ? 'pan-y' : 'pan-x',
      },
      onPointerdown: onPointerDown,
      onTouchstart: onTouchStart,
      onTouchmove: onTouchMove,
      onTouchend: onTouchEnd,
      onTouchcancel: onTouchCancel,
    },
    dataAttrs({
      ...openState(state.value.open),
      disabled: state.value.disabled,
      swipeDirection: state.value.swipeDirection,
      swiping: state.value.swiping,
    }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
