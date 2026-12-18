import { shallowRef, watch, type Ref } from 'vue'
import { platform } from '../../internal/platform'
import {
  clamp,
  closestComposed,
  containsComposed,
  findScrollableTouchTarget,
  getActiveElement,
  getElementAtPoint,
  getEventTarget,
  getParentNode,
  isHTMLElement,
  useAnimationFrame,
  useTimeout,
} from '../../utils'
import type { DialogModal } from '../dialog/context'
import { DrawerViewportCssVariables } from './dataAttributes'

const KEYBOARD_RESIZE_THRESHOLD = 60
const KEYBOARD_VISIBILITY_MARGIN = 16
// Spaced so a smooth scroll progresses between passes and CSS transitions reacting to focus settle.
const KEYBOARD_REALIGN_INTERVAL = 150
const KEYBOARD_REALIGN_MAX_PASSES = 4
const KEYBOARD_SETTLE_FRAME_LIMIT = 60
const KEYBOARD_SCROLL_STALL_FRAMES = 3
const KEYBOARD_SCROLL_MAX_REISSUES = 3
const INPUT_TAP_MOVE_THRESHOLD = 10
const INPUT_TAP_HIT_SLOP = 16
const KEYBOARD_INPUT_TYPES = new Set([
  'email',
  'number',
  'password',
  'search',
  'tel',
  'text',
  'url',
])
const INTERACTIVE_SELECTOR =
  'button,a[href],[role="button"],select,[tabindex]:not([tabindex="-1"]),input:not([type=\'hidden\']):not([disabled]),[contenteditable]:not([contenteditable=\'false\']),textarea:not([disabled])'

const SLACK_PROPERTIES = ['overflowAnchor', 'paddingBottom', 'scrollPaddingBottom'] as const
type SlackStyles = Record<(typeof SLACK_PROPERTIES)[number], string>

interface ScrollAdjustment {
  readonly element: HTMLElement
  readonly observer: MutationObserver
  /** The element's own inline values: restored on release, refreshed when a re-render rewrites them. */
  readonly base: SlackStyles
  readonly applied: SlackStyles
  slack: number
  computedPaddingBottom: number
  computedScrollPaddingBottom: number
}

interface KeyboardVisualViewport {
  readonly top: number
  readonly bottom: number
  /** The browser is still resizing the layout viewport to the visual viewport. */
  readonly resizing: boolean
}

interface KeyboardTouchTarget {
  readonly focusTarget: HTMLElement
  readonly clickTarget: HTMLElement
}

// The lift point landed on another interactive element or label: the caller must not fall back
// to the touchstart target, which would steal the tap meant for that element.
const KEYBOARD_TAP_BLOCKED = Symbol('KeyboardTapBlocked')

export interface UseDrawerVirtualKeyboardOptions {
  rootElement: Readonly<Ref<HTMLElement | null>>
  open: Readonly<Ref<boolean>>
  mounted: Readonly<Ref<boolean>>
  modal: Readonly<Ref<DialogModal>>
  nestedDrawerOpen: Readonly<Ref<boolean>>
}

/**
 * Keeps focused fields of a bottom-sheet drawer visible above the software keyboard and exposes
 * its height as `--drawer-keyboard-inset`.
 */
export function useDrawerVirtualKeyboard(options: UseDrawerVirtualKeyboardOptions) {
  const { rootElement, open, mounted, modal, nestedDrawerOpen } = options
  const inset = shallowRef<number | null>(null)

  let pendingKeyboardFocusMoved = false
  let keyboardTouchStart: { x: number; y: number } | null = null
  let focusedKeyboardTarget: HTMLElement | null = null
  let keyboardScrollAdjustment: ScrollAdjustment | null = null
  let programmaticKeyboardFocus = false
  let getKeyboardViewportFn: (() => KeyboardVisualViewport | null) | null = null
  const keyboardFocusFrame = useAnimationFrame()
  const keyboardRealignTimeout = useTimeout()

  function restoreKeyboardScrollAdjustment() {
    const adjustment = keyboardScrollAdjustment
    if (!adjustment) return
    keyboardScrollAdjustment = null
    if (adjustment.observer.takeRecords().length > 0) adoptRewrittenScrollSlack(adjustment)
    adjustment.observer.disconnect()
    for (const property of SLACK_PROPERTIES) {
      adjustment.element.style[property] = adjustment.base[property]
    }
  }

  function applyKeyboardScrollSlack(adjustment: ScrollAdjustment) {
    const { element } = adjustment
    element.style.overflowAnchor = 'none'
    // The baseline below the content is at least the visibility margin, so the last field never
    // ends flush against the keyboard when the container's own padding is smaller.
    element.style.paddingBottom = `${
      adjustment.slack + Math.max(adjustment.computedPaddingBottom, KEYBOARD_VISIBILITY_MARGIN)
    }px`
    element.style.scrollPaddingBottom = `${
      adjustment.computedScrollPaddingBottom + KEYBOARD_VISIBILITY_MARGIN
    }px`
    for (const property of SLACK_PROPERTIES) adjustment.applied[property] = element.style[property]
  }

  // A re-render of the scroll container (e.g. a changed `style` binding) rewrites the inline
  // slack; the new values become the element's own baseline.
  function adoptRewrittenScrollSlack(adjustment: ScrollAdjustment) {
    const { element } = adjustment
    const rewritten = SLACK_PROPERTIES.filter(
      (property) => element.style[property] !== adjustment.applied[property],
    )
    for (const property of rewritten) adjustment.base[property] = element.style[property]
    return rewritten
  }

  function handleScrollContainerMutation() {
    const adjustment = keyboardScrollAdjustment
    if (!adjustment) return
    if (!adjustment.element.isConnected) {
      restoreKeyboardScrollAdjustment()
      return
    }
    const rewritten = adoptRewrittenScrollSlack(adjustment)
    if (rewritten.length === 0) return
    const styles = getComputedStyle(adjustment.element)
    if (rewritten.includes('paddingBottom')) {
      adjustment.computedPaddingBottom = Number.parseFloat(styles.paddingBottom) || 0
    }
    if (rewritten.includes('scrollPaddingBottom')) {
      adjustment.computedScrollPaddingBottom = Number.parseFloat(styles.scrollPaddingBottom) || 0
    }
    applyKeyboardScrollSlack(adjustment)
  }

  function setKeyboardScrollSlack(element: HTMLElement, slack: number, root: HTMLElement) {
    const roundedSlack = Math.max(0, Math.ceil(slack))
    let adjustment = keyboardScrollAdjustment

    if (roundedSlack === 0) {
      restoreKeyboardScrollAdjustment()
      return
    }

    if (adjustment && (!adjustment.element.isConnected || adjustment.element !== element)) {
      restoreKeyboardScrollAdjustment()
      adjustment = null
    }

    if (!adjustment) {
      const styles = getComputedStyle(element)
      const base = {} as SlackStyles
      for (const property of SLACK_PROPERTIES) base[property] = element.style[property]
      adjustment = {
        element,
        observer: new MutationObserver(handleScrollContainerMutation),
        base,
        applied: { ...base },
        slack: roundedSlack,
        computedPaddingBottom: Number.parseFloat(styles.paddingBottom) || 0,
        computedScrollPaddingBottom: Number.parseFloat(styles.scrollPaddingBottom) || 0,
      }
      adjustment.observer.observe(element, { attributes: true, attributeFilter: ['style'] })
      // Catches the container's removal, which no focus or viewport event reports.
      if (element !== root) adjustment.observer.observe(root, { childList: true, subtree: true })
      keyboardScrollAdjustment = adjustment
    }

    adjustment.slack = roundedSlack
    applyKeyboardScrollSlack(adjustment)
  }

  function resetTouchTrackingState() {
    pendingKeyboardFocusMoved = false
    keyboardTouchStart = null
  }

  watch(
    [open, mounted, modal, nestedDrawerOpen, rootElement] as const,
    ([isOpen, isMounted, modalValue, nestedOpen, root], _, onCleanup) => {
      if (!isMounted || !isOpen) {
        focusedKeyboardTarget = null
        restoreKeyboardScrollAdjustment()
        keyboardFocusFrame.cancel()
        return
      }

      if (!root) {
        restoreKeyboardScrollAdjustment()
        return
      }

      const doc = root.ownerDocument
      const win = doc.defaultView ?? window
      const visualViewport = win.visualViewport

      let keyboardScrollElement: HTMLElement | null = null
      let keyboardScrollDestination = 0
      let keyboardScrollChecks = 0
      let keyboardScrollObserved = -1
      let keyboardScrollStalledFrames = 0
      let keyboardScrollReissues = 0
      let keyboardVisualHeight = -1
      let tallestLayoutHeight = win.innerHeight
      let layoutWidth = win.innerWidth
      let smallViewportProbe: HTMLElement | null = null

      // Chrome on iOS shrinks the layout viewport to the visual viewport after the keyboard opens,
      // so the keyboard's visual height is remembered to keep it detected once the overlap is gone.
      const getKeyboardViewport = (): KeyboardVisualViewport | null => {
        if (!visualViewport || visualViewport.scale !== 1) return null

        const layoutHeight = win.innerHeight
        const visualHeight = visualViewport.height

        // A keyboard that resizes the layout viewport shrinks both heights together; detect it as
        // a drop from the tallest layout viewport. Android only: iOS Safari's toolbar changes the
        // layout viewport height by about as much.
        let layoutShrunk = false
        if (platform.android) {
          if (win.innerWidth !== layoutWidth) {
            layoutWidth = win.innerWidth
            tallestLayoutHeight = layoutHeight
          }
          tallestLayoutHeight = Math.max(tallestLayoutHeight, layoutHeight)
          layoutShrunk = tallestLayoutHeight - layoutHeight > KEYBOARD_RESIZE_THRESHOLD
        }

        if (layoutHeight - visualHeight > KEYBOARD_RESIZE_THRESHOLD || layoutShrunk) {
          keyboardVisualHeight = visualHeight
        } else if (Math.abs(visualHeight - keyboardVisualHeight) > KEYBOARD_RESIZE_THRESHOLD) {
          keyboardVisualHeight = -1
          return null
        }

        if (!smallViewportProbe) {
          smallViewportProbe = doc.createElement('div')
          smallViewportProbe.style.cssText = 'position:fixed;top:0;height:100svh;visibility:hidden'
          doc.body.appendChild(smallViewportProbe)
        }

        const layoutFollowsKeyboard =
          smallViewportProbe.offsetHeight - visualHeight <= KEYBOARD_RESIZE_THRESHOLD
        const top = Math.max(0, visualViewport.offsetTop)

        return {
          top,
          // Fixed content already sits above the keyboard, so an inset would lift it twice.
          bottom: layoutFollowsKeyboard ? layoutHeight : Math.min(layoutHeight, top + visualHeight),
          resizing: layoutFollowsKeyboard && Math.abs(layoutHeight - visualHeight) >= 1,
        }
      }

      getKeyboardViewportFn = getKeyboardViewport

      const setDrawerKeyboardInset = (value: number) => {
        const next = Math.max(0, Math.ceil(value))
        root.style.setProperty(DrawerViewportCssVariables.keyboardInset, `${next}px`)
        inset.value = next
      }

      // WebKit's native reveal scroll can move the page even while the scroll lock hides
      // overflow. While the drawer is modal, any window scroll during keyboard interaction is
      // spurious, so pin the page to the position it had when the drawer opened.
      const baseScrollX = win.scrollX
      const baseScrollY = win.scrollY

      const restoreWindowScroll = (): boolean => {
        if (
          modalValue !== true ||
          nestedOpen ||
          !focusedKeyboardTarget ||
          (win.scrollX === baseScrollX && win.scrollY === baseScrollY) ||
          getKeyboardViewport() == null
        ) {
          return false
        }
        // Instant, so a global `scroll-behavior: smooth` cannot animate the restore.
        win.scrollTo({ left: baseScrollX, top: baseScrollY, behavior: 'instant' })
        return true
      }

      // Native focus changes (the iOS keyboard's previous/next arrows) commit WebKit's reveal
      // scroll before `focusin`. `focusout` on the outgoing field fires before focus lands, so
      // override the incoming field's geometry there and restore it in `focusin`.
      let restorePreemptedFocus: (() => void) | null = null

      const consumePreemptedFocus = () => {
        restorePreemptedFocus?.()
        restorePreemptedFocus = null
      }

      const preemptFocusReveal = (
        target: HTMLElement,
        keyboardViewport: KeyboardVisualViewport,
      ) => {
        consumePreemptedFocus()
        // Presenting the field as already centered in the visible band above the keyboard makes
        // both the in-page reveal and the viewport pan no-ops.
        const rect = target.getBoundingClientRect()
        restorePreemptedFocus = overrideGeometryDuringFocus(
          target,
          (keyboardViewport.top + keyboardViewport.bottom - rect.top - rect.bottom) / 2,
        )
      }

      const alignFocusedKeyboardTarget = () => {
        consumePreemptedFocus()

        const target = focusedKeyboardTarget
        if (nestedOpen || !target || !containsComposed(root, target)) {
          setDrawerKeyboardInset(0)
          restoreKeyboardScrollAdjustment()
          return
        }

        restoreWindowScroll()

        const keyboardViewport = getKeyboardViewport()
        if (!keyboardViewport) {
          setDrawerKeyboardInset(0)
          restoreKeyboardScrollAdjustment()
          return
        }

        setDrawerKeyboardInset(win.innerHeight - keyboardViewport.bottom)

        const scrollTarget = findKeyboardScrollTarget(target, root)
        if (!scrollTarget) {
          restoreKeyboardScrollAdjustment()
          return
        }

        const scrollTargetRect = scrollTarget.getBoundingClientRect()
        const clippedBottom = Math.min(scrollTargetRect.bottom, keyboardViewport.bottom)
        // A sub-pixel overlap is rounding, not the keyboard covering anything.
        const overlap = scrollTargetRect.bottom - keyboardViewport.bottom
        setKeyboardScrollSlack(scrollTarget, overlap > 1 ? overlap : 0, root)

        const maxScrollTop = Math.max(0, scrollTarget.scrollHeight - scrollTarget.clientHeight)
        if (maxScrollTop <= 0) return

        const clippedTop = Math.max(scrollTargetRect.top, keyboardViewport.top)
        const visibleTop = clippedTop + KEYBOARD_VISIBILITY_MARGIN
        const visibleBottom = clippedBottom - KEYBOARD_VISIBILITY_MARGIN
        if (visibleBottom <= visibleTop) return

        // Centered in the visible band, matching iOS. Android scroll views reveal a covered field
        // by the minimum distance and leave a visible one in place.
        const android = platform.android
        const targetRect = target.getBoundingClientRect()
        let offset = (targetRect.top + targetRect.bottom - visibleTop - visibleBottom) / 2
        if (android) {
          const margin = clamp(
            (clippedBottom - clippedTop - targetRect.height) / 2,
            0,
            KEYBOARD_VISIBILITY_MARGIN,
          )
          offset = 0
          if (targetRect.top < clippedTop) {
            offset = targetRect.top - clippedTop - margin
          } else if (targetRect.bottom > clippedBottom) {
            offset = Math.min(
              targetRect.bottom - clippedBottom + margin,
              targetRect.top - clippedTop - margin,
            )
          }
        }
        const destination = Math.round(clamp(scrollTarget.scrollTop + offset, 0, maxScrollTop))

        if (android && Math.abs(scrollTarget.scrollTop - destination) <= 1) {
          keyboardScrollElement = null
          return
        }

        // WebKit restarts a smooth scroll re-issued while the layout viewport resizes.
        const settled =
          keyboardScrollElement === scrollTarget &&
          !keyboardViewport.resizing &&
          Math.abs(keyboardScrollDestination - destination) <= 1

        if (!settled) {
          // Commit only once the destination holds across two checks; scrolling toward a
          // mid-transition destination overshoots.
          const checks = keyboardScrollElement === scrollTarget ? keyboardScrollChecks + 1 : 1
          keyboardScrollElement = scrollTarget
          keyboardScrollDestination = destination
          keyboardScrollChecks = checks
          keyboardScrollObserved = -1
          keyboardScrollReissues = 0
          if (checks <= KEYBOARD_SETTLE_FRAME_LIMIT) {
            keyboardFocusFrame.request(alignFocusedKeyboardTarget)
            return
          }
        } else if (keyboardScrollObserved >= 0) {
          // Re-issue an in-flight scroll only once it stalls: WebKit and Chrome cancel smooth
          // scrolls when their native reveal resolves.
          const current = scrollTarget.scrollTop
          if (!android) {
            if (Math.abs(current - destination) <= 1) return
            if (current !== keyboardScrollObserved) {
              keyboardScrollObserved = current
              return
            }
          } else {
            if (current !== keyboardScrollObserved) {
              keyboardScrollObserved = current
              keyboardScrollStalledFrames = 0
              keyboardFocusFrame.request(alignFocusedKeyboardTarget)
              return
            }
            keyboardScrollStalledFrames += 1
            if (keyboardScrollStalledFrames < KEYBOARD_SCROLL_STALL_FRAMES) {
              keyboardFocusFrame.request(alignFocusedKeyboardTarget)
              return
            }
            if (keyboardScrollReissues >= KEYBOARD_SCROLL_MAX_REISSUES) return
            keyboardScrollReissues += 1
          }
        }

        keyboardScrollElement = scrollTarget
        keyboardScrollDestination = destination
        keyboardScrollChecks = 0
        keyboardScrollObserved = scrollTarget.scrollTop
        keyboardScrollStalledFrames = 0
        animateKeyboardScroll(scrollTarget, destination)
        if (android) keyboardFocusFrame.request(alignFocusedKeyboardTarget)
      }

      const scheduleKeyboardFocusAlignment = () => {
        keyboardFocusFrame.request(alignFocusedKeyboardTarget)
      }

      // With the keyboard already up no viewport events follow a focus move, and WebKit's
      // asynchronous reveal cancels in-flight scrolls, so re-align on an interval.
      const scheduleDelayedKeyboardRealign = () => {
        let remainingPasses = KEYBOARD_REALIGN_MAX_PASSES
        const realign = () => {
          alignFocusedKeyboardTarget()
          remainingPasses -= 1
          if (remainingPasses > 0) keyboardRealignTimeout.start(KEYBOARD_REALIGN_INTERVAL, realign)
        }
        keyboardRealignTimeout.start(KEYBOARD_REALIGN_INTERVAL, realign)
      }

      // A tap's compatibility mousedown moves focus before mouseup/click hit-test the same
      // point, so releasing the inset and slack is deferred to keep the target under the finger.
      const releaseFocusedKeyboardTarget = () => {
        focusedKeyboardTarget = null
        keyboardVisualHeight = -1
        keyboardRealignTimeout.clear()
        scheduleKeyboardFocusAlignment()
      }

      const captureFocusedKeyboardTarget = (eventTarget: EventTarget | null) => {
        if (nestedOpen) return false
        const target = resolveKeyboardInputTarget(eventTarget)
        if (!target || !containsComposed(root, target)) return false
        if (focusedKeyboardTarget !== target) keyboardScrollElement = null
        focusedKeyboardTarget = target
        return true
      }

      const handleFocus = (event: FocusEvent) => {
        const target = focusedKeyboardTarget
        // iOS 27 dispatches focus before recording the native focus options; reapply
        // preventScroll before focusin so keyboard-arrow navigation retains it.
        if (restorePreemptedFocus && target && target === getEventTarget(event)) {
          target.focus({ preventScroll: true })
        }
      }

      const handleFocusIn = (event: FocusEvent) => {
        programmaticKeyboardFocus = false
        consumePreemptedFocus()

        if (!captureFocusedKeyboardTarget(getEventTarget(event))) {
          // Focus landed outside any drawer keyboard input (e.g. a consumer focus handler
          // redirected it); the suppressed tap-path focusout would otherwise leave stale state.
          releaseFocusedKeyboardTarget()
          return
        }

        if (getKeyboardViewport() != null) scheduleDelayedKeyboardRealign()
        scheduleKeyboardFocusAlignment()
      }

      const handleFocusOut = (event: FocusEvent) => {
        // The blur inside `focusKeyboardInputWithoutPageScroll` is followed synchronously by a
        // re-focus; handling it would run the reveal against the off-screen geometry.
        if (programmaticKeyboardFocus) return

        if (captureFocusedKeyboardTarget(event.relatedTarget)) {
          const target = focusedKeyboardTarget
          const keyboardViewport = getKeyboardViewport()
          if (target && keyboardViewport) preemptFocusReveal(target, keyboardViewport)
          scheduleKeyboardFocusAlignment()
          return
        }

        releaseFocusedKeyboardTarget()
      }

      const handleViewportUpdate = () => {
        if (focusedKeyboardTarget || captureFocusedKeyboardTarget(getActiveElement(doc))) {
          scheduleKeyboardFocusAlignment()
        }
      }

      const handleWindowScroll = () => {
        // Recompute the inset once the page is back at rest; mid-reveal measurements inflate it.
        if (restoreWindowScroll()) scheduleKeyboardFocusAlignment()
      }

      // Once a finger is down the user owns the scroll position: stop the settle loop and the
      // delayed passes, which cannot tell a user scroll from a canceled reveal scroll.
      const cancelKeyboardRealignOnPointerDown = () => {
        if (focusedKeyboardTarget) keyboardFocusFrame.cancel()
        keyboardRealignTimeout.clear()
        keyboardScrollElement = null
      }

      const cleanups: Array<() => void> = []
      const listen = (
        target: EventTarget,
        type: string,
        handler: (event: never) => void,
        capture = false,
      ) => {
        const listener = handler as EventListener
        target.addEventListener(type, listener, capture)
        cleanups.push(() => target.removeEventListener(type, listener, capture))
      }

      if (visualViewport) {
        listen(visualViewport, 'resize', handleViewportUpdate)
        listen(visualViewport, 'scroll', handleViewportUpdate)
        // Chrome can keep resizing the layout viewport after visual viewport events stop.
        listen(win, 'resize', handleViewportUpdate)
      }
      listen(doc, 'focus', handleFocus, true)
      listen(doc, 'focusin', handleFocusIn, true)
      listen(doc, 'focusout', handleFocusOut, true)
      listen(win, 'scroll', handleWindowScroll)
      listen(doc, 'pointerdown', cancelKeyboardRealignOnPointerDown, true)

      if (captureFocusedKeyboardTarget(getActiveElement(doc))) scheduleKeyboardFocusAlignment()

      onCleanup(() => {
        cleanups.forEach((cleanup) => cleanup())
        consumePreemptedFocus()
        focusedKeyboardTarget = null
        restoreKeyboardScrollAdjustment()
        keyboardFocusFrame.cancel()
        keyboardRealignTimeout.clear()
        getKeyboardViewportFn = null
        smallViewportProbe?.remove()
        root.style.removeProperty(DrawerViewportCssVariables.keyboardInset)
        inset.value = null
      })
    },
    { immediate: true, flush: 'post' },
  )

  function onTouchStart(event: TouchEvent) {
    const touch = event.touches[0]
    pendingKeyboardFocusMoved = false
    keyboardTouchStart = touch ? { x: touch.clientX, y: touch.clientY } : null
  }

  function onTouchMove(event: TouchEvent) {
    const touch = event.touches[0]
    const touchStart = keyboardTouchStart
    if (!touch || !touchStart || pendingKeyboardFocusMoved) return
    // Past the threshold the gesture is a scroll or swipe, not a tap-to-focus.
    if (
      Math.abs(touch.clientX - touchStart.x) > INPUT_TAP_MOVE_THRESHOLD ||
      Math.abs(touch.clientY - touchStart.y) > INPUT_TAP_MOVE_THRESHOLD
    ) {
      pendingKeyboardFocusMoved = true
    }
  }

  // Focuses the keyboard input under a tap synchronously, so iOS opens the software keyboard.
  function focusTappedKeyboardInput(event: TouchEvent) {
    const root = rootElement.value
    if (
      !open.value ||
      !mounted.value ||
      nestedDrawerOpen.value ||
      !root ||
      !keyboardTouchStart ||
      pendingKeyboardFocusMoved
    ) {
      return
    }

    const touch = event.changedTouches?.[0] ?? event.touches?.[0]
    const rootNode = root.getRootNode()
    const nativeEventTarget = getEventTarget(event)
    const pointTarget = touch
      ? resolveKeyboardTouchTargetFromPoint(rootNode, touch.clientX, touch.clientY)
      : null

    if (pointTarget === KEYBOARD_TAP_BLOCKED) return

    const keyboardTarget = touch && (pointTarget ?? resolveKeyboardTouchTarget(nativeEventTarget))
    if (
      !keyboardTarget ||
      !containsComposed(root, keyboardTarget.focusTarget) ||
      !containsComposed(root, keyboardTarget.clickTarget)
    ) {
      return
    }

    const { clickTarget, focusTarget } = keyboardTarget
    const doc = focusTarget.ownerDocument
    const win = doc.defaultView ?? window

    // While pinch-zoomed, alignment is suspended; native behavior handles focus and caret.
    if (win.visualViewport && win.visualViewport.scale !== 1) return

    // Already focused with the keyboard up: let the native tap reposition the caret. Android
    // re-shows a dismissed keyboard on a native tap, so it always lets it through.
    if (
      getActiveElement(doc) === focusTarget &&
      (platform.android || !win.visualViewport || getKeyboardViewportFn?.() != null)
    ) {
      return
    }

    // iOS only opens the software keyboard for a focus inside the touch gesture. The flag
    // suppresses the `focusout` of the intermediate blur.
    event.preventDefault()
    programmaticKeyboardFocus = true
    try {
      focusKeyboardInputWithoutPageScroll(focusTarget)
    } finally {
      programmaticKeyboardFocus = false
    }
    // Preventing the touchend default suppresses the compatibility mouse events, including
    // `click`; re-dispatch it on the original tap target with the tap coordinates.
    dispatchKeyboardClick(clickTarget, touch)
    // iOS 27 hides the keyboard for focus moves after a native dismissal, and label activation
    // drops preventScroll; refocusing the already-focused input restores both.
    if (getActiveElement(doc) === focusTarget) focusTarget.focus({ preventScroll: true })
  }

  function onTouchEnd(event: TouchEvent) {
    focusTappedKeyboardInput(event)
    resetTouchTrackingState()
  }

  return { inset, onTouchStart, onTouchMove, onTouchEnd, onTouchCancel: resetTouchTrackingState }
}

function findKeyboardScrollTarget(target: HTMLElement, root: HTMLElement): HTMLElement | null {
  // Starts at the parent: scrolling a field's own content never moves its box out from under the
  // keyboard. Falls back to an ancestor that only becomes scrollable once slack is added.
  const start = getParentNode(target)
  return (
    findScrollableTouchTarget(start, root) ??
    findScrollableTouchTarget(start, root, { allowOverflowIntent: true })
  )
}

function isKeyboardInputElement(element: HTMLElement): boolean {
  if (element.isContentEditable) return true
  const win = element.ownerDocument.defaultView ?? window
  if (
    element instanceof win.HTMLTextAreaElement ||
    (element instanceof win.HTMLInputElement && KEYBOARD_INPUT_TYPES.has(element.type))
  ) {
    // Disabled controls cannot focus, so the re-dispatched click must not reach them.
    return !element.matches(':disabled')
  }
  return false
}

// Inherited-editable descendants are not focusable; resolve them to the editing host.
function getContentEditableHost(element: HTMLElement): HTMLElement {
  let host = element
  while (host.parentElement?.isContentEditable) host = host.parentElement
  return host
}

function resolveKeyboardInputTarget(target: EventTarget | null): HTMLElement | null {
  if (!isHTMLElement(target)) return null
  if (isKeyboardInputElement(target)) {
    return target.isContentEditable ? getContentEditableHost(target) : target
  }
  const label = closestComposed(target, 'label') as HTMLLabelElement | null
  const control = label?.control ?? null
  return isHTMLElement(control) && isKeyboardInputElement(control) ? control : null
}

function resolveKeyboardTouchTarget(target: EventTarget | null): KeyboardTouchTarget | null {
  if (!isHTMLElement(target)) return null
  const focusTarget = resolveKeyboardInputTarget(target)
  return focusTarget ? { focusTarget, clickTarget: target } : null
}

function resolveKeyboardTouchTargetFromPoint(
  root: Node,
  clientX: number,
  clientY: number,
): KeyboardTouchTarget | typeof KEYBOARD_TAP_BLOCKED | null {
  const exactTarget = getElementAtPoint(root, clientX, clientY)
  const exactKeyboardTarget = resolveKeyboardTouchTarget(exactTarget)
  if (exactKeyboardTarget) return exactKeyboardTarget

  // Probing nearby points compensates for iOS retargeting taps while the page reacts to the
  // keyboard, but must not steal a tap that lands on another interactive element or label.
  if (closestComposed(exactTarget, INTERACTIVE_SELECTOR) || closestComposed(exactTarget, 'label')) {
    return KEYBOARD_TAP_BLOCKED
  }

  for (const [offsetX, offsetY] of [
    [0, INPUT_TAP_HIT_SLOP],
    [0, -INPUT_TAP_HIT_SLOP],
    [INPUT_TAP_HIT_SLOP, 0],
    [-INPUT_TAP_HIT_SLOP, 0],
  ] as const) {
    const keyboardTarget = resolveKeyboardInputTarget(
      getElementAtPoint(root, clientX + offsetX, clientY + offsetY),
    )
    if (keyboardTarget) return { focusTarget: keyboardTarget, clickTarget: keyboardTarget }
  }

  return null
}

function dispatchKeyboardClick(target: HTMLElement, touch: Pick<Touch, 'clientX' | 'clientY'>) {
  const win = target.ownerDocument.defaultView ?? window
  const ClickEvent = win.PointerEvent ?? win.MouseEvent
  target.dispatchEvent(
    new ClickEvent('click', {
      bubbles: true,
      cancelable: true,
      clientX: touch.clientX,
      clientY: touch.clientY,
      detail: 1,
      view: win,
    }),
  )
}

function animateKeyboardScroll(element: HTMLElement, scrollTop: number) {
  const win = element.ownerDocument.defaultView ?? window
  const behavior: ScrollBehavior = win.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    ? 'auto'
    : 'smooth'
  element.scrollTo({ top: scrollTop, behavior })
}

function focusKeyboardInputWithoutPageScroll(target: HTMLElement) {
  const wasFocused = getActiveElement(target.ownerDocument) === target
  // iOS Safari can still scroll the page for transformed sheets even with preventScroll, so the
  // input moves off-screen for the synchronous focus call only.
  const restoreStyles = overrideGeometryDuringFocus(target, -2000)
  try {
    if (wasFocused) target.blur()
    target.focus({ preventScroll: true })
  } finally {
    restoreStyles()
  }
}

// Overrides the painted geometry WebKit samples when an element gains focus. The rect is hidden
// rather than detached so layout is unaffected; callers restore before the next paint.
function overrideGeometryDuringFocus(target: HTMLElement, translateY: number): () => void {
  const previousOpacity = target.style.opacity
  const previousTransform = target.style.transform
  const previousTransition = target.style.transition

  target.style.transition = 'none'
  target.style.opacity = '0'
  target.style.transform = `translateY(${translateY}px)`

  return () => {
    target.style.opacity = previousOpacity
    target.style.transform = previousTransform
    target.style.transition = previousTransition
  }
}
