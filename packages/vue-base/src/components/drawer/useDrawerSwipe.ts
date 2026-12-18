import { onScopeDispose } from 'vue'
import { resolveSnapPoint, type DrawerRootContext, type DrawerSwipeDirection } from './context'

const START_THRESHOLD = 4
const VELOCITY_THRESHOLD = 0.5
const DISMISS_FRACTION = 0.5
const RELEASE_IDLE = 100

const TEXT_FIELD = 'input, textarea, select, [contenteditable=""], [contenteditable="true"]'

export function axisOf(direction: DrawerSwipeDirection): 'x' | 'y' {
  return direction === 'up' || direction === 'down' ? 'y' : 'x'
}

export function signOf(direction: DrawerSwipeDirection) {
  return direction === 'down' || direction === 'right' ? 1 : -1
}

function isIgnored(target: Element, root: Element, axis: 'x' | 'y') {
  const ignore = target.closest('[data-base-ui-swipe-ignore]')
  if (ignore && root.contains(ignore)) {
    const value = ignore.getAttribute('data-base-ui-swipe-ignore')
    if (!value || value === axis) return true
  }
  return !!target.closest(TEXT_FIELD)
}

function scrolledAway(target: Element, root: Element, direction: DrawerSwipeDirection) {
  for (let el: Element | null = target; el && el !== root.parentElement; el = el.parentElement) {
    if (!(el instanceof HTMLElement)) continue
    if (direction === 'down' && el.scrollTop > 0) return true
    if (direction === 'up' && el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true
    if (direction === 'right' && el.scrollLeft > 0) return true
    if (direction === 'left' && el.scrollLeft + el.clientWidth < el.scrollWidth - 1) return true
  }
  return false
}

/** Pointer-driven swipe to dismiss and snap for `Drawer.Popup`. */
export function useDrawerSwipe(ctx: DrawerRootContext) {
  let start: { x: number; y: number; time: number; pointerId: number } | null = null
  let last = { value: 0, time: 0 }
  let velocity = 0
  let target: HTMLElement | null = null

  function cleanup() {
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('pointerup', onPointerUp)
    window.removeEventListener('pointercancel', onPointerCancel)
    start = null
  }
  onScopeDispose(cleanup)

  function distanceOf(event: PointerEvent) {
    const axis = axisOf(ctx.swipeDirection.value)
    return axis === 'y' ? event.clientY - start!.y : event.clientX - start!.x
  }

  function onPointerDown(event: PointerEvent) {
    if (event.button !== 0 || !ctx.dialog.open.value) return
    const el = event.currentTarget as HTMLElement
    const origin = event.target as Element
    const direction = ctx.swipeDirection.value
    if (isIgnored(origin, el, axisOf(direction))) return
    if (event.pointerType === 'mouse' && origin.closest('[data-drawer-content]')) return
    if (scrolledAway(origin, el, direction)) return
    target = el
    start = {
      x: event.clientX,
      y: event.clientY,
      time: event.timeStamp,
      pointerId: event.pointerId,
    }
    last = { value: 0, time: event.timeStamp }
    velocity = 0
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerCancel)
  }

  function onPointerMove(event: PointerEvent) {
    if (!start || event.pointerId !== start.pointerId) return
    const direction = ctx.swipeDirection.value
    const sign = signOf(direction)
    const raw = distanceOf(event)
    if (!ctx.swiping.value) {
      const cross = axisOf(direction) === 'y' ? event.clientX - start.x : event.clientY - start.y
      if (Math.abs(raw) < START_THRESHOLD) return
      if (Math.abs(cross) > Math.abs(raw)) {
        cleanup()
        return
      }
      ctx.swiping.value = true
      try {
        target?.setPointerCapture(event.pointerId)
      } catch {
        // Synthetic or already released pointers cannot be captured.
      }
    }
    const towards = raw * sign
    const limit = -ctx.snapOffset.value
    const damped = towards < limit ? limit - Math.sqrt(limit - towards) : towards
    const value = damped * sign
    const dt = event.timeStamp - last.time
    if (dt > 0) velocity = ((value - last.value) * sign) / dt
    last = { value, time: event.timeStamp }
    ctx.movement.value = axisOf(direction) === 'y' ? { x: 0, y: value } : { x: value, y: 0 }
  }

  function settle(event: PointerEvent) {
    const direction = ctx.swipeDirection.value
    const sign = signOf(direction)
    const axis = axisOf(direction)
    const moved = (axis === 'y' ? ctx.movement.value.y : ctx.movement.value.x) * sign
    const size = axis === 'y' ? ctx.popupSize.value.height : ctx.popupSize.value.width
    if (event.timeStamp - last.time > RELEASE_IDLE) velocity = 0
    const fast = Math.abs(velocity) > VELOCITY_THRESHOLD
    ctx.strength.value = Math.min(1, Math.max(0.1, 1 - Math.abs(velocity) / 4))

    const points = ctx.snapPoints.value
    if (points.length && axis === 'y') {
      const viewport = window.innerHeight
      const height = ctx.popupSize.value.height
      const visible = height - ctx.snapOffset.value - moved
      const sorted = points
        .map((point) => ({ point, height: Math.min(height, resolveSnapPoint(point, viewport)) }))
        .sort((a, b) => a.height - b.height)
      const currentIndex = sorted.findIndex((p) => p.point === ctx.activeSnapPoint.value)
      let index: number
      if (fast && !ctx.snapToSequentialPoints.value) {
        index = Math.max(-1, Math.min(sorted.length - 1, currentIndex + (velocity > 0 ? -1 : 1)))
        if (velocity < 0 && moved > 0) index = currentIndex
      } else {
        index = sorted.reduce(
          (best, p, i) =>
            Math.abs(p.height - visible) < Math.abs(sorted[best]!.height - visible) ? i : best,
          0,
        )
        if (visible < sorted[0]!.height * DISMISS_FRACTION) index = -1
      }
      if (index < 0) ctx.close('swipe', event)
      else ctx.setSnapPoint(sorted[index]!.point, 'swipe', event)
    } else if (size && (moved > size * DISMISS_FRACTION || (fast && velocity > 0 && moved > 0))) {
      ctx.close('swipe', event)
    }
    ctx.movement.value = { x: 0, y: 0 }
  }

  function onPointerUp(event: PointerEvent) {
    if (!start || event.pointerId !== start.pointerId) return
    if (ctx.swiping.value) {
      settle(event)
      ctx.swiping.value = false
      // Keep the click that ends a drag from activating whatever is under the pointer.
      window.addEventListener('click', stopClick, { capture: true, once: true })
      setTimeout(() => window.removeEventListener('click', stopClick, true))
    }
    cleanup()
  }

  function stopClick(event: Event) {
    event.stopPropagation()
  }

  function onPointerCancel() {
    ctx.swiping.value = false
    ctx.movement.value = { x: 0, y: 0 }
    cleanup()
  }

  return { onPointerDown }
}
