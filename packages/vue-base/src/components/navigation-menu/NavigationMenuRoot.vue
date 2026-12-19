<script setup lang="ts">
import {
  computed,
  nextTick,
  reactive,
  ref,
  shallowReactive,
  shallowRef,
  onScopeDispose,
  useAttrs,
  watch,
} from 'vue'
import { isLeavingTowardPopup, isPointInSafeArea } from '../../internal/hover'
import { isExemptTarget, useLayer } from '../../internal/layer'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { useTransitionStatus } from '../../internal/transition'
import {
  contains,
  createChangeDetails,
  focusElement,
  getActiveElement,
  getTabbables,
  isClient,
  mergeProps,
  useControllableState,
  useEventListener,
  useTimeout,
} from '../../utils'
import {
  provideNavigationMenuRootContext,
  useParentNavigationMenu,
  type NavigationMenuActivationDirection,
  type NavigationMenuChangeEventDetails,
  type NavigationMenuChangeReason,
  type NavigationMenuChangeRequest,
  type NavigationMenuRootActions,
  type NavigationMenuOrientation,
  type NavigationMenuRootContext,
} from './context'

export interface NavigationMenuRootProps extends PrimitiveProps {
  /** The value of the open item (`v-model`). `null` means closed. */
  modelValue?: unknown
  /** The initially open item when uncontrolled. */
  defaultValue?: unknown
  /** How long to wait (ms) before opening on hover. */
  delay?: number
  /** How long to wait (ms) before closing after the pointer leaves. */
  closeDelay?: number
  orientation?: NavigationMenuOrientation
}

export interface NavigationMenuRootState {
  open: boolean
  nested: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<NavigationMenuRootProps>(), {
  as: undefined,
  modelValue: undefined,
  defaultValue: undefined,
  delay: 50,
  closeDelay: 50,
  orientation: 'horizontal',
})
const emit = defineEmits<{
  'update:modelValue': [value: unknown]
  valueChange: [value: unknown, details: NavigationMenuChangeEventDetails]
  openChangeComplete: [open: boolean]
}>()
defineSlots<{ default?: (state: NavigationMenuRootState) => unknown }>()

const PATIENT_CLICK_THRESHOLD = 500

const attrs = useAttrs()
const parent = useParentNavigationMenu()
const nested = !!parent
const { forwardRef, element: rootEl } = useForwardElement()

const value = useControllableState<unknown>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue ?? null,
  onChange: (v) => emit('update:modelValue', v),
})
const currentValue = computed(() => value.value ?? null)
const open = computed(() => currentValue.value !== null)

const positionerEl = shallowRef<HTMLElement | null>(null)
const popupEl = shallowRef<HTMLElement | null>(null)
const viewportEl = shallowRef<HTMLElement | null>(null)
const arrowEl = shallowRef<HTMLElement | null>(null)
const triggers = shallowReactive(new Map<unknown, HTMLElement>())
const contents = shallowReactive(new Map<unknown, HTMLElement>())
const lastValue = shallowRef<unknown>(currentValue.value)
const openReason = ref<NavigationMenuChangeReason | null>(null)
const activationDirection = ref<NavigationMenuActivationDirection>(null)
const popupSize = reactive({ width: 0, height: 0 })
let openedAt = 0

watch(currentValue, (v) => {
  if (v !== null) lastValue.value = v
})

// Set by `preventUnmountOnClose()`: keeps the closed popup mounted until `unmount()` is called.
const held = ref(false)
const transition = useTransitionStatus(open, popupEl, {
  onComplete: (isOpen) => {
    if (!isOpen && held.value) return
    finishClose(isOpen)
  },
})
function finishClose(isOpen: boolean) {
  if (!isOpen && !open.value) lastValue.value = null
  emit('openChangeComplete', isOpen)
}
const mounted = computed(() => transition.mounted.value || held.value)
const transitionStatus = computed(() =>
  held.value && !open.value ? 'ending' : transition.transitionStatus.value,
)
const transitionAttrs = computed(() => ({
  'data-starting-style': transitionStatus.value === 'starting' ? '' : undefined,
  'data-ending-style': transitionStatus.value === 'ending' ? '' : undefined,
}))

const instant = ref(true)
let instantFrame: number | undefined
function cancelInstantFrame() {
  if (instantFrame !== undefined) cancelAnimationFrame(instantFrame)
  instantFrame = undefined
}
// A fresh open positions instantly; transitions apply again once it has settled.
function settleInstant() {
  instant.value = true
  instantFrame = requestAnimationFrame(() => {
    instantFrame = requestAnimationFrame(() => {
      instantFrame = undefined
      instant.value = false
    })
  })
}
if (open.value && isClient) settleInstant()
watch(open, (isOpen, wasOpen) => {
  cancelInstantFrame()
  if (!isOpen) {
    instant.value = true
    return
  }
  held.value = false
  if (!wasOpen) settleInstant()
})
onScopeDispose(cancelInstantFrame)

const activeValue = computed(() =>
  open.value ? currentValue.value : mounted.value ? lastValue.value : null,
)
const activeTrigger = computed(() =>
  activeValue.value === null ? null : (triggers.get(activeValue.value) ?? null),
)
const activeContent = computed(() =>
  activeValue.value === null ? null : (contents.get(activeValue.value) ?? null),
)

// A nested menu without its own positioner renders inline in the parent's content: like Base UI,
// it never dismisses itself, so Escape and outside presses close the parent menu instead.
const inline = computed(() => nested && !positionerEl.value)

const layer = useLayer({
  open: () => open.value && !inline.value,
  elements: () => [positionerEl, popupEl, viewportEl],
  triggers: () => [rootEl],
  kind: 'navigation-menu',
  onDismiss: (reason, event) => setValue(null, { reason, event }),
})

function getDirection(from: HTMLElement | undefined, to: HTMLElement | undefined) {
  if (!from || !to) return null
  const a = from.getBoundingClientRect()
  const b = to.getBoundingClientRect()
  if (props.orientation === 'vertical') return b.top >= a.top ? 'down' : 'up'
  return b.left >= a.left ? 'right' : 'left'
}

function setValue(next: unknown, request: NavigationMenuChangeRequest): boolean {
  const prev = currentValue.value
  const normalized = next ?? null
  if (Object.is(prev, normalized)) return true
  openTimer.clear()
  closeTimer.clear()
  let preventUnmount = false
  const details: NavigationMenuChangeEventDetails = createChangeDetails(
    request.reason,
    request.event ?? new Event('base-ui'),
    {
      trigger: undefined,
      preventUnmountOnClose: () => {
        preventUnmount = true
      },
    },
  )
  emit('valueChange', normalized, details)
  if (details.isCanceled) return false
  const prevTrigger = prev === null ? undefined : triggers.get(prev)
  activationDirection.value =
    prev !== null && normalized !== null
      ? getDirection(prevTrigger, request.trigger ?? triggers.get(normalized))
      : null
  const focusInside = layer.contains(getActiveElement())
  value.value = normalized
  if (normalized === null) {
    held.value = preventUnmount && mounted.value
    openReason.value = null
    if (request.reason === 'escape-key' || (focusInside && request.reason !== 'focus-out')) {
      focusElement(prevTrigger)
    }
  } else {
    openReason.value = request.reason
    openedAt = Date.now()
  }
  return true
}

const openTimer = useTimeout()
const closeTimer = useTimeout()

function onTriggerEnter(itemValue: unknown, trigger: HTMLElement, event: PointerEvent) {
  if (event.pointerType === 'touch') return
  closeTimer.clear()
  const details = { reason: 'trigger-hover' as const, event, trigger }
  if (open.value) {
    if (!Object.is(currentValue.value, itemValue)) setValue(itemValue, details)
    return
  }
  openTimer.start(props.delay, () => setValue(itemValue, details))
}

function onTriggerClick(itemValue: unknown, trigger: HTMLElement, event: MouseEvent) {
  openTimer.clear()
  const details = { reason: 'trigger-press' as const, event, trigger }
  if (!Object.is(currentValue.value, itemValue)) {
    setValue(itemValue, details)
    return
  }
  if (inline.value) return
  // A click right after a hover-open keeps the menu open instead of toggling it closed.
  if (openReason.value === 'trigger-hover' && Date.now() - openedAt < PATIENT_CLICK_THRESHOLD) {
    openReason.value = 'trigger-press'
    return
  }
  setValue(null, details)
}

let leavePoint: { x: number; y: number } | null = null

const hoverOpened = computed(() => open.value && openReason.value === 'trigger-hover')

function isPointerInside(event: PointerEvent) {
  const target = event.target as Node | null
  const trigger = activeTrigger.value
  if (contains(trigger, target) || layer.contains(target)) return true
  const floating = positionerEl.value ?? popupEl.value
  if (!trigger || !floating || !leavePoint) return false
  const point = { x: event.clientX, y: event.clientY }
  return isPointInSafeArea(
    point,
    leavePoint,
    trigger.getBoundingClientRect(),
    floating.getBoundingClientRect(),
  )
}

function scheduleHoverClose(event: Event) {
  if (closeTimer.isStarted()) return
  closeTimer.start(props.closeDelay, () => {
    if (hoverOpened.value) setValue(null, { reason: 'trigger-hover', event })
  })
}

useEventListener(
  () => (hoverOpened.value ? document : null),
  'pointermove',
  (event: PointerEvent) => {
    if (event.pointerType === 'touch') return
    if (isPointerInside(event)) closeTimer.clear()
    else scheduleHoverClose(event)
  },
)
useEventListener(
  () => (hoverOpened.value ? document : null),
  'pointerout',
  (event: PointerEvent) => {
    if (!event.relatedTarget && event.pointerType !== 'touch') scheduleHoverClose(event)
  },
)

function onFocusOut(event: FocusEvent) {
  if (!open.value) return
  const related = event.relatedTarget as Node | null
  if (!related || contains(rootEl.value, related) || layer.contains(related)) return
  if (isExemptTarget(related)) return
  setValue(null, { reason: 'focus-out', event })
}

let pendingContentFocus = false
function requestContentFocus() {
  pendingContentFocus = true
  tryFocusContent()
}
function tryFocusContent() {
  const content = activeContent.value
  if (!pendingContentFocus || !content || !contains(viewportEl.value, content)) return
  pendingContentFocus = false
  const target = getTabbables(content)[0] ?? popupEl.value
  if (target) focusElement(target)
}
watch([activeContent, viewportEl], () => nextTick(tryFocusContent), { flush: 'post' })
watch(open, (isOpen) => {
  if (!isOpen) pendingContentFocus = false
})

function register(map: Map<unknown, HTMLElement>, key: unknown, el: HTMLElement) {
  map.set(key, el)
  return () => {
    if (map.get(key) === el) map.delete(key)
  }
}

const context: NavigationMenuRootContext = {
  value: currentValue,
  activeValue,
  open,
  mounted,
  transitionStatus,
  transitionAttrs,
  instant,
  openReason,
  activationDirection,
  orientation: computed(() => props.orientation),
  nested,
  layer,
  rootEl,
  positionerEl,
  popupEl,
  viewportEl,
  arrowEl,
  activeTrigger,
  activeContent,
  popupSize,
  registerTrigger: (key, el) => register(triggers, key, el),
  registerContent: (key, el) => register(contents, key, el),
  setValue,
  closeTree: (request) => {
    if (setValue(null, request)) parent?.closeTree(request)
  },
  onTriggerEnter,
  onTriggerLeave: (event) => {
    openTimer.clear()
    const point = { x: event.clientX, y: event.clientY }
    const trigger = event.currentTarget as HTMLElement
    const floating = positionerEl.value ?? popupEl.value
    const towardPopup =
      !!floating &&
      isLeavingTowardPopup(point, trigger.getBoundingClientRect(), floating.getBoundingClientRect())
    // Only a leave toward the popup gets a safe triangle; jumping anywhere else starts the close.
    leavePoint = towardPopup ? point : null
    const related = event.relatedTarget as Node | null
    if (hoverOpened.value && !towardPopup && !layer.contains(related)) scheduleHoverClose(event)
  },
  onTriggerClick,
  onFocusOut,
  requestContentFocus,
}
provideNavigationMenuRootContext(context)

const actions: NavigationMenuRootActions = {
  close: () => setValue(null, { reason: 'imperative-action' }),
  unmount: () => {
    if (!held.value || open.value) return
    held.value = false
    finishClose(false)
  },
}
// Base UI `actionsRef`: reach these through a template ref on the Root.
defineExpose(actions)

const state = computed<NavigationMenuRootState>(() => ({ open: open.value, nested }))
const rootProps = computed(() => mergeProps({ onFocusout: onFocusOut }, attrs))
</script>

<template>
  <Primitive
    :ref="forwardRef"
    :as="as ?? (nested ? 'div' : 'nav')"
    :as-child="asChild"
    v-bind="rootProps"
  >
    <slot v-bind="state" />
  </Primitive>
</template>
