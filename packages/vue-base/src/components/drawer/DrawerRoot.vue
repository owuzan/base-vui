<script setup lang="ts" generic="Payload = unknown">
import { computed, onScopeDispose, ref, shallowRef, watch, type ComputedRef } from 'vue'
import { createChangeDetails, useControllableState, useEventListener } from '../../utils'
import { platform } from '../../internal/platform'
import type { DialogModal, DialogOpenChangeReason, DialogRootActions } from '../dialog/context'
import { useDialogRoot, type DialogRootBaseProps } from '../dialog/useDialogRoot'
import {
  provideDrawerRootContext,
  resolveSnapPoint,
  useOptionalDrawerProviderContext,
  useOptionalDrawerRootContext,
  type DrawerOpenChangeDetails,
  type DrawerOpenChangeReason,
  type DrawerRootContext,
  type DrawerSnapPoint,
  type DrawerSnapPointChangeDetails,
  type DrawerSnapPointChangeReason,
  type DrawerSwipeDirection,
} from './context'

export interface DrawerRootProps<Payload = unknown> extends DialogRootBaseProps<Payload> {
  /**
   * `true` traps focus, locks scroll and hides outside content; `'trap-focus'` traps focus and
   * hides outside content from assistive technology, but leaves page scroll unlocked.
   */
  modal?: DialogModal
  /** Whether pressing outside the popup should not close the drawer. */
  disablePointerDismissal?: boolean
  /** Direction in which a swipe dismisses the drawer. */
  swipeDirection?: DrawerSwipeDirection
  /** Positions the drawer can rest at. */
  snapPoints?: DrawerSnapPoint[]
  /** The active snap point (controlled, `v-model:snap-point`). */
  snapPoint?: DrawerSnapPoint | null
  /** The initially active snap point (uncontrolled). Defaults to the first snap point. */
  defaultSnapPoint?: DrawerSnapPoint | null
  /** Choose the next snap point by drag distance only, ignoring release velocity. */
  snapToSequentialPoints?: boolean
}

export interface DrawerRootState<Payload = unknown> {
  open: boolean
  /** Payload of the active trigger, or the one passed to `handle.openWithPayload()`. */
  payload: Payload | undefined
}

interface CloseWatcherLike extends EventTarget {
  destroy: () => void
}

const props = withDefaults(defineProps<DrawerRootProps<Payload>>(), {
  open: undefined,
  triggerId: undefined,
  defaultTriggerId: undefined,
  modal: true,
  swipeDirection: 'down',
  snapPoints: () => [],
  snapPoint: undefined,
  defaultSnapPoint: undefined,
})
const emit = defineEmits<{
  'update:open': [open: boolean]
  openChange: [open: boolean, details: DrawerOpenChangeDetails]
  openChangeComplete: [open: boolean]
  'update:triggerId': [triggerId: string | null]
  'update:snapPoint': [snapPoint: DrawerSnapPoint | null]
  snapPointChange: [snapPoint: DrawerSnapPoint | null, details: DrawerSnapPointChangeDetails]
}>()
defineSlots<{ default?: (state: DrawerRootState<Payload>) => unknown }>()

const swipeDismissed = ref(false)

const { context: dialog, actions } = useDialogRoot({
  props,
  role: 'dialog',
  modal: () => props.modal,
  dismissOnOutsidePress: () => !props.disablePointerDismissal,
  callbacks: {
    onUpdateOpen: (value) => emit('update:open', value),
    onOpenChange: (value, details) => emit('openChange', value, details),
    onOpenChangeComplete: (value) => {
      if (!value) swipeDismissed.value = false
      emit('openChangeComplete', value)
    },
    onUpdateTriggerId: (value) => emit('update:triggerId', value),
  },
})

const parent = useOptionalDrawerRootContext()
const provider = useOptionalDrawerProviderContext()

const defaultSnapPoint = () =>
  props.defaultSnapPoint !== undefined ? props.defaultSnapPoint : (props.snapPoints[0] ?? null)
const snapPointState = useControllableState<DrawerSnapPoint | null>({
  prop: () => props.snapPoint,
  defaultProp: defaultSnapPoint(),
  onChange: (value) => emit('update:snapPoint', value),
})
const activeSnapPoint = computed<DrawerSnapPoint | null>({
  get: () => {
    const point = snapPointState.value
    const points = props.snapPoints
    const stale = point === null || !points.some((p) => Object.is(p, point))
    return props.snapPoint === undefined && points.length > 0 && stale ? defaultSnapPoint() : point
  },
  set: (value) => (snapPointState.value = value),
})

function setSnapPoint(
  point: DrawerSnapPoint | null,
  reason: DrawerSnapPointChangeReason,
  event?: Event,
) {
  if (point === activeSnapPoint.value) return
  const details = createChangeDetails(reason, event)
  emit('snapPointChange', point, details)
  if (details.isCanceled) return
  activeSnapPoint.value = point
}

const viewportHeight = ref(typeof window === 'undefined' ? 0 : window.innerHeight)
useEventListener(
  () => (typeof window === 'undefined' ? null : window),
  'resize',
  () => (viewportHeight.value = window.innerHeight),
)

const popupSize = ref({ width: 0, height: 0 })
const children = shallowRef(new Set<DrawerRootContext>())
const hasNestedDrawer = computed(() => [...children.value].some((c) => c.dialog.mounted.value))
let observer: ResizeObserver | undefined
// While a nested drawer is mounted the popup may be sized from `--drawer-frontmost-height`, so
// keep its own last measured size (as Base UI does).
function measure(el: HTMLElement) {
  if (popupSize.value.height > 0 && hasNestedDrawer.value) return
  popupSize.value = { width: el.offsetWidth, height: el.offsetHeight }
}
watch(
  dialog.popupElement,
  (el) => {
    observer?.disconnect()
    if (!el) return
    observer = new ResizeObserver(() => measure(el))
    observer.observe(el)
    measure(el)
  },
  { immediate: true },
)
onScopeDispose(() => observer?.disconnect())

const vertical = computed(() => props.swipeDirection === 'up' || props.swipeDirection === 'down')

const snapOffset = computed(() => {
  const point = activeSnapPoint.value
  if (point === null || !props.snapPoints.length || !vertical.value) return 0
  const height = popupSize.value.height
  return Math.max(0, height - Math.min(height, resolveSnapPoint(point, viewportHeight.value)))
})

const swiping = ref(false)
const movement = ref({ x: 0, y: 0 })
const strength = ref(1)
const swipeAreaProgress = ref<number | null>(null)
const progress = computed(() => {
  const size = vertical.value ? popupSize.value.height : popupSize.value.width
  const distance = vertical.value ? movement.value.y : movement.value.x
  const sign = props.swipeDirection === 'up' || props.swipeDirection === 'left' ? -1 : 1
  if (!size) return 0
  return Math.min(1, Math.max(0, (sign * distance + snapOffset.value) / size))
})

const openChildren = computed(() => [...children.value].filter((c) => c.dialog.open.value))

const context: DrawerRootContext = {
  dialog,
  parent,
  swipeDirection: computed(() => props.swipeDirection),
  swiping,
  movement,
  progress,
  strength,
  swipeDismissed,
  popupSize,
  snapPoints: computed(() => props.snapPoints),
  activeSnapPoint,
  snapOffset,
  expanded: computed(() => activeSnapPoint.value === 1),
  snapToSequentialPoints: computed(() => props.snapToSequentialPoints),
  setSnapPoint,
  close: (reason: DrawerOpenChangeReason, event?: Event, uncancelable?: boolean) => {
    if (reason === 'swipe') swipeDismissed.value = true
    const applied = dialog.setOpen(false, {
      reason: reason as DialogOpenChangeReason,
      event,
      uncancelable,
    })
    if (!applied || dialog.open.value) swipeDismissed.value = false
    return applied
  },
  swipeAreaProgress,
  children,
  hasNestedDrawer,
  nestedOpenCount: computed(() =>
    openChildren.value.reduce((sum, child) => sum + 1 + child.nestedOpenCount.value, 0),
  ),
  nestedSwiping: computed(() =>
    openChildren.value.some((child) => child.swiping.value || child.nestedSwiping.value),
  ),
  frontmostHeight: computed(() => {
    const front = openChildren.value[openChildren.value.length - 1]
    return front ? front.frontmostHeight.value : popupSize.value.height
  }),
}

if (parent) {
  parent.children.value = new Set([...parent.children.value, context])
  onScopeDispose(() => {
    const next = new Set(parent.children.value)
    next.delete(context)
    parent.children.value = next
  })
}

if (provider) {
  watch(
    dialog.open,
    (value, previous) => {
      if (value) provider.openCount.value++
      else if (previous) provider.openCount.value--
    },
    { immediate: true },
  )
  onScopeDispose(() => {
    if (dialog.open.value) provider.openCount.value--
  })
  watch(
    () => {
      if (swipeAreaProgress.value !== null) return null
      const swipeProgress = dialog.open.value && !dialog.nested.value ? progress.value : 0
      return {
        swipeProgress,
        frontmostHeight: swipeProgress > 0 ? context.frontmostHeight.value : 0,
      }
    },
    (state) => {
      if (state) provider.setVisualState(state)
    },
    { immediate: true },
  )
  onScopeDispose(() => provider.setVisualState({ swipeProgress: 0, frontmostHeight: 0 }))
}

watch(dialog.open, (value) => {
  if (value) strength.value = 1
  if (value && props.snapPoint === undefined && props.defaultSnapPoint === undefined) {
    activeSnapPoint.value = props.snapPoints[0] ?? null
  }
})

provideDrawerRootContext(context)

// The Android back gesture closes the topmost drawer, like Base UI (Chromium-only API).
watch(
  () => dialog.open.value && dialog.nestedOpenDialogCount.value === 0,
  (active, _, onCleanup) => {
    if (!active || typeof window === 'undefined' || !platform.android) return
    const Ctor = (window as { CloseWatcher?: new () => CloseWatcherLike }).CloseWatcher
    if (!Ctor) return
    const watcher = new Ctor()
    const onCancel = (event: Event) => {
      if (!dialog.open.value) return
      // Only one close request per user activation may be prevented, like a native `<dialog>`.
      if (!context.close('close-watcher', event, !event.cancelable)) event.preventDefault()
    }
    watcher.addEventListener('cancel', onCancel)
    onCleanup(() => {
      watcher.removeEventListener('cancel', onCancel)
      watcher.destroy()
    })
  },
  { immediate: true },
)

const open = dialog.open
const payload = dialog.payload as ComputedRef<Payload | undefined>

defineExpose<DialogRootActions>(actions)
</script>

<template>
  <slot :open="open" :payload="payload" />
</template>
