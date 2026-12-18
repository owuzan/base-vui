import { onScopeDispose, watch } from 'vue'
import { contains } from '../../utils/dom'
import { useTimeout } from '../../utils/useTimeout'
import type { LayerApi } from '../layer/useLayer'

export type HoverOpenChangeReason = 'trigger-hover' | 'trigger-focus'

export interface Point {
  x: number
  y: number
}

export interface HoverTriggerConfig {
  delay: number
  closeDelay: number
  /** Hover and focus are ignored when false. */
  enabled?: boolean
}

export interface UseHoverInteractionOptions {
  open: () => boolean
  onOpenChange: (
    open: boolean,
    reason: HoverOpenChangeReason,
    event: Event | undefined,
    trigger: HTMLElement | undefined,
  ) => void
  /** Floating elements (positioner, popup). Pointer over them keeps a hoverable popup open. */
  popupElements: () => HTMLElement[]
  /** The trigger the popup is currently anchored to. */
  activeTrigger?: () => HTMLElement | null | undefined
  /** Descendant layers of the popup also count as inside. */
  layer?: LayerApi
  /** Whether the pointer may move from the trigger into the popup without closing it. */
  hoverable?: () => boolean
  /** Whether leaving the trigger/popup closes it (e.g. false once a hover popover was clicked). */
  closeOnLeave?: () => boolean
  /** All triggers of the popup; focus moving between them while open skips the focus delay. */
  triggers?: () => Iterable<HTMLElement>
}

type Side = 'top' | 'bottom' | 'left' | 'right'

const SAFE_AREA_GRACE = 100

function inTriangle(p: Point, a: Point, b: Point, c: Point) {
  const sign = (p1: Point, p2: Point, p3: Point) =>
    (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y)
  const d1 = sign(p, a, b)
  const d2 = sign(p, b, c)
  const d3 = sign(p, c, a)
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0
  return !(hasNeg && hasPos)
}

function inRect(p: Point, r: { left: number; right: number; top: number; bottom: number }) {
  return p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom
}

/** Safe triangle from where the pointer left the trigger to the popup, plus the gap. */
export function isPointInSafeArea(point: Point, apex: Point, trigger: DOMRect, popup: DOMRect) {
  const side = getPopupSide(trigger, popup)
  if (!side) return false

  const gap =
    side === 'bottom'
      ? { left: trigger.left, right: trigger.right, top: trigger.bottom - 1, bottom: popup.top + 1 }
      : side === 'top'
        ? {
            left: trigger.left,
            right: trigger.right,
            top: popup.bottom - 1,
            bottom: trigger.top + 1,
          }
        : side === 'right'
          ? {
              left: trigger.right - 1,
              right: popup.left + 1,
              top: trigger.top,
              bottom: trigger.bottom,
            }
          : {
              left: popup.right - 1,
              right: trigger.left + 1,
              top: trigger.top,
              bottom: trigger.bottom,
            }
  if (inRect(point, gap)) return true

  const [b, c]: [Point, Point] =
    side === 'bottom'
      ? [
          { x: popup.left, y: popup.top },
          { x: popup.right, y: popup.top },
        ]
      : side === 'top'
        ? [
            { x: popup.left, y: popup.bottom },
            { x: popup.right, y: popup.bottom },
          ]
        : side === 'right'
          ? [
              { x: popup.left, y: popup.top },
              { x: popup.left, y: popup.bottom },
            ]
          : [
              { x: popup.right, y: popup.top },
              { x: popup.right, y: popup.bottom },
            ]
  return inTriangle(point, apex, b, c)
}

function getPopupSide(trigger: DOMRect, popup: DOMRect): Side | undefined {
  if (popup.top >= trigger.bottom - 1) return 'bottom'
  if (popup.bottom <= trigger.top + 1) return 'top'
  if (popup.left >= trigger.right - 1) return 'right'
  if (popup.right <= trigger.left + 1) return 'left'
  return undefined
}

/** Whether the pointer left the trigger through the edge that faces the popup. */
export function isLeavingTowardPopup(point: Point, trigger: DOMRect, popup: DOMRect) {
  const side = getPopupSide(trigger, popup)
  if (side === 'bottom') return point.y >= trigger.bottom - 1
  if (side === 'top') return point.y <= trigger.top + 1
  if (side === 'right') return point.x >= trigger.right - 1
  if (side === 'left') return point.x <= trigger.left + 1
  return false
}

function unionRect(elements: HTMLElement[]): DOMRect | undefined {
  const rects = elements.map((el) => el.getBoundingClientRect()).filter((r) => r.width || r.height)
  if (rects.length === 0) return undefined
  const left = Math.min(...rects.map((r) => r.left))
  const top = Math.min(...rects.map((r) => r.top))
  const right = Math.max(...rects.map((r) => r.right))
  const bottom = Math.max(...rects.map((r) => r.bottom))
  return new DOMRect(left, top, right - left, bottom - top)
}

/** Hover (and focus) open/close with delays and a safe polygon, like Floating UI `useHover`. */
export function useHoverInteraction(options: UseHoverInteractionOptions) {
  const openTimer = useTimeout()
  const closeTimer = useTimeout()
  const focusTimer = useTimeout()
  let lastConfig: HoverTriggerConfig = { delay: 0, closeDelay: 0 }
  let stopTracking: (() => void) | undefined
  let openedByFocus = false

  const hoverable = () => options.hoverable?.() ?? true
  const closeOnLeave = () => options.closeOnLeave?.() ?? true

  const isInside = (target: Node | null | undefined) =>
    !!target &&
    (options.popupElements().some((el) => contains(el, target)) ||
      !!options.layer?.contains(target))

  const cancelTracking = () => {
    stopTracking?.()
    stopTracking = undefined
  }

  const clear = () => {
    openTimer.clear()
    focusTimer.clear()
    closeTimer.clear()
    cancelTracking()
  }

  const close = (reason: HoverOpenChangeReason, event?: Event) => {
    clear()
    if (options.open()) options.onOpenChange(false, reason, event, undefined)
  }

  const scheduleClose = (event: Event) => {
    if (lastConfig.closeDelay > 0)
      closeTimer.start(lastConfig.closeDelay, () => close('trigger-hover', event))
    else close('trigger-hover', event)
  }

  // While the pointer rests in the safe area the popup closes after this grace period.
  const restartGrace = (event: Event) =>
    closeTimer.start(Math.max(lastConfig.closeDelay, SAFE_AREA_GRACE), () =>
      close('trigger-hover', event),
    )

  const track = (trigger: HTMLElement, apex: Point, event: Event) => {
    cancelTracking()
    restartGrace(event)
    const onMove = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (isInside(target) || contains(trigger, target)) {
        closeTimer.clear()
        cancelTracking()
        return
      }
      const popupRect = unionRect(options.popupElements())
      const point = { x: event.clientX, y: event.clientY }
      if (popupRect && isPointInSafeArea(point, apex, trigger.getBoundingClientRect(), popupRect)) {
        restartGrace(event)
        return
      }
      cancelTracking()
      scheduleClose(event)
    }
    document.addEventListener('pointermove', onMove)
    stopTracking = () => document.removeEventListener('pointermove', onMove)
  }

  watch(
    () => (hoverable() ? options.popupElements() : []),
    (elements, _, onCleanup) => {
      const onEnter = (event: PointerEvent) => {
        if (event.pointerType === 'touch') return
        closeTimer.clear()
        cancelTracking()
      }
      const onLeave = (event: PointerEvent) => {
        if (event.pointerType === 'touch' || !options.open() || !closeOnLeave()) return
        const related = event.relatedTarget as Node | null
        const trigger = options.activeTrigger?.()
        if (isInside(related) || contains(trigger, related)) return
        scheduleClose(event)
      }
      for (const el of elements) {
        el.addEventListener('pointerenter', onEnter)
        el.addEventListener('pointerleave', onLeave)
      }
      onCleanup(() => {
        for (const el of elements) {
          el.removeEventListener('pointerenter', onEnter)
          el.removeEventListener('pointerleave', onLeave)
        }
      })
    },
    { immediate: true, flush: 'post' },
  )

  onScopeDispose(cancelTracking)

  /** Pointer handlers for a trigger. `config` is read when the pointer enters. */
  const triggerProps = (config: () => HoverTriggerConfig) => ({
    onPointerenter: (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      const current = config()
      if (current.enabled === false) return
      const trigger = event.currentTarget as HTMLElement
      lastConfig = current
      closeTimer.clear()
      cancelTracking()
      if (options.open() && (options.activeTrigger?.() ?? trigger) === trigger) return
      const open = () => {
        openedByFocus = false
        options.onOpenChange(true, 'trigger-hover', event, trigger)
      }
      if (current.delay > 0) openTimer.start(current.delay, open)
      else open()
    },
    onPointerleave: (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      openTimer.clear()
      const trigger = event.currentTarget as HTMLElement
      if (!options.open() || !closeOnLeave()) return
      if (options.activeTrigger && options.activeTrigger() !== trigger) return
      if (!hoverable()) {
        scheduleClose(event)
        return
      }
      if (isInside(event.relatedTarget as Node | null)) return
      const apex = { x: event.clientX, y: event.clientY }
      const popupRect = unionRect(options.popupElements())
      if (!popupRect || !isLeavingTowardPopup(apex, trigger.getBoundingClientRect(), popupRect)) {
        scheduleClose(event)
        return
      }
      track(trigger, apex, event)
    },
  })

  const isTrigger = (node: Node | null) =>
    !!node && [...(options.triggers?.() ?? [])].some((trigger) => contains(trigger, node))

  /** Focus handlers: keyboard focus opens after `delay`; blur closes a popup that focus opened. */
  const focusProps = (config: () => { enabled?: boolean; delay?: number }) => ({
    onFocus: (event: FocusEvent) => {
      const trigger = event.currentTarget as HTMLElement
      const { enabled, delay } = config()
      if (enabled === false || !trigger.matches(':focus-visible')) return
      const open = () => {
        clear()
        openedByFocus = true
        options.onOpenChange(true, 'trigger-focus', event, trigger)
      }
      const fromOtherTrigger = options.open() && isTrigger(event.relatedTarget as Node | null)
      if (!delay || fromOtherTrigger) open()
      else focusTimer.start(delay, open)
    },
    onBlur: (event: FocusEvent) => {
      openTimer.clear()
      focusTimer.clear()
      if (!openedByFocus || isInside(event.relatedTarget as Node | null)) return
      openedByFocus = false
      if (options.open()) options.onOpenChange(false, 'trigger-focus', event, undefined)
    },
  })

  return { triggerProps, focusProps, clear, close, cancelPendingOpen: () => openTimer.clear() }
}
