<script setup lang="ts" generic="Payload = unknown">
import { computed, ref, shallowRef, watch, type ComputedRef } from 'vue'
import {
  createPopupStore,
  usePopupActionsRef,
  usePopupHandleRoot,
  usePopupOpenChange,
  useTriggerRegistry,
  useActiveTriggerId,
  type PopupActionsRef,
  type PopupHandle,
  type PopupRootActions,
} from '../../internal/floating'
import { useHoverInteraction } from '../../internal/hover'
import { useLayer } from '../../internal/layer'
import { useHideOthers, useScrollLock } from '../../internal/modal'
import { useTransitionStatus, waitForAnimations } from '../../internal/transition'
import { useControllableState, useId, useTimeout } from '../../utils'
import {
  providePopoverRootContext,
  type PopoverInstantType,
  type PopoverOpenChangeDetails,
  type PopoverOpenChangeReason,
} from './context'

export interface PopoverRootProps<Payload = unknown> {
  /** Whether the popover is open (controlled). Use with `v-model:open`. */
  open?: boolean
  /** Whether the popover is initially open (uncontrolled). */
  defaultOpen?: boolean
  /** Connects detached triggers created with `createHandle()` and opens it imperatively. */
  handle?: PopupHandle<Payload>
  /** Id of the trigger the popup is anchored to (controlled, `v-model:trigger-id`). */
  triggerId?: string | null
  /** Id of the trigger an initially open popup is anchored to (uncontrolled). */
  defaultTriggerId?: string | null
  /**
   * `true` locks scroll and blocks outside presses, `'trap-focus'` only traps focus. Focus is
   * trapped only while a `Popover.Close` is rendered inside the popup; ignored when hover-opened.
   */
  modal?: boolean | 'trap-focus'
  /** Receives the imperative `{ close, unmount }` actions: a ref, or a callback in templates. */
  actionsRef?: PopupActionsRef
}

export interface PopoverRootState<Payload = unknown> {
  open: boolean
  /** Payload of the active trigger. */
  payload: Payload | undefined
}

export type PopoverRootActions = PopupRootActions

const PATIENT_CLICK_THRESHOLD = 500

const props = withDefaults(defineProps<PopoverRootProps<Payload>>(), {
  open: undefined,
  defaultOpen: false,
  triggerId: undefined,
  defaultTriggerId: undefined,
  modal: false,
  actionsRef: undefined,
})

const emit = defineEmits<{
  'update:open': [open: boolean]
  openChange: [open: boolean, details: PopoverOpenChangeDetails]
  openChangeComplete: [open: boolean]
  'update:triggerId': [triggerId: string | null]
}>()

defineSlots<{ default?: (state: PopoverRootState<Payload>) => unknown }>()

const open = useControllableState({
  prop: () => props.open,
  defaultProp: props.defaultOpen,
  onChange: (value) => emit('update:open', value),
})

const popupEl = shallowRef<HTMLElement | null>(null)
const positionerEl = shallowRef<HTMLElement | null>(null)
const { triggers, activeTrigger, anchorTrigger, registerTrigger } = useTriggerRegistry()
const openReason = ref<PopoverOpenChangeReason | null>(null)
const instant = ref<PopoverInstantType>()
const popupId = useId(undefined, 'popover-popup')
const titleId = ref<string>()
const descriptionId = ref<string>()
const closePartCount = ref(0)
const stickTimer = useTimeout()
let stickIfOpen = false
let requestedOpen: boolean | undefined

const openChange = usePopupOpenChange<PopoverOpenChangeReason>({
  anchorTrigger: () => anchorTrigger.value,
  emit: (value, details) => emit('openChange', value, details),
})

function getInstantType(next: boolean, reason: PopoverOpenChangeReason, event?: Event) {
  if (reason === 'focus-out') return 'focus'
  if (reason === 'trigger-press' && (event as MouseEvent | undefined)?.detail === 0) return 'click'
  if (!next && (reason === 'escape-key' || reason === 'none')) return 'dismiss'
  return undefined
}

function setOpen(
  next: boolean,
  reason: PopoverOpenChangeReason,
  event?: Event,
  trigger?: HTMLElement,
) {
  const switchingTrigger = next && !!trigger && trigger !== anchorTrigger.value
  if (next === open.value && !switchingTrigger) return
  if (!openChange.request(next, reason, event, trigger)) return
  if (next && trigger) activeTrigger.value = trigger
  openReason.value = next ? reason : null
  instant.value = getInstantType(next, reason, event)
  if (!next) {
    hover.clear()
    stickTimer.clear()
  }
  if (reason === 'trigger-hover') {
    stickIfOpen = true
    stickTimer.start(PATIENT_CLICK_THRESHOLD, () => (stickIfOpen = false))
  }
  requestedOpen = next
  open.value = next
}

watch(
  () => props.open,
  (value) => {
    if (value !== undefined && value !== requestedOpen) instant.value = undefined
    requestedOpen = undefined
  },
)

// A popup that moved to another trigger reports `trigger-change` once the move has animated.
watch(anchorTrigger, async (trigger, previous) => {
  if (!trigger || !previous || trigger === previous || !open.value) return
  instant.value = undefined
  await waitForAnimations(positionerEl.value)
  if (open.value && anchorTrigger.value === trigger) instant.value = 'trigger-change'
})
watch(open, (value) => {
  if (!value && instant.value === 'trigger-change') instant.value = undefined
})

const layer = useLayer({
  open,
  elements: () => [positionerEl, popupEl],
  triggers: () => [...triggers],
  modal: () => modal.value === true,
  kind: 'popover',
  onDismiss: (reason, event) => setOpen(false, reason, event),
})

const hover = useHoverInteraction({
  open: () => open.value,
  onOpenChange: (value, _reason, event, trigger) => setOpen(value, 'trigger-hover', event, trigger),
  popupElements: () => [positionerEl.value, popupEl.value].filter((el) => !!el),
  activeTrigger: () => anchorTrigger.value,
  layer,
  closeOnLeave: () => openReason.value === 'trigger-hover',
})

const modal = computed(() => (openReason.value === 'trigger-hover' ? false : props.modal))

const { mounted, transitionAttrs, transitionStatus, unmount } = useTransitionStatus(open, popupEl, {
  onComplete: (value) => emit('openChangeComplete', value),
  preventUnmount: openChange.preventUnmount,
})

useScrollLock(() => open.value && modal.value === true)
useHideOthers(
  () => open.value && modal.value === true,
  () => [...layer.subtreeElements.value, ...(anchorTrigger.value ? [anchorTrigger.value] : [])],
)

const store = props.handle?.store ?? createPopupStore()

const context = providePopoverRootContext({
  open,
  setOpen,
  store,
  mounted,
  transitionAttrs,
  transitionStatus,
  openReason,
  instant,
  modal,
  anchorTrigger,
  registerTrigger,
  popupEl,
  positionerEl,
  popupId,
  titleId,
  descriptionId,
  closePartCount,
  isStickyOpen: () => stickIfOpen,
  layer,
  hover,
})

const payload = usePopupHandleRoot({
  store,
  context,
  actions: {
    open: (trigger) => setOpen(true, 'imperative-action', undefined, trigger),
    close: () => setOpen(false, 'imperative-action'),
    isOpen: () => open.value,
  },
  activeTrigger: () => anchorTrigger.value,
}) as ComputedRef<Payload | undefined>

useActiveTriggerId({
  store,
  activeTrigger,
  triggerId: () => props.triggerId,
  defaultTriggerId: props.defaultTriggerId,
  onChange: (id) => emit('update:triggerId', id),
})

const actions: PopoverRootActions = {
  close: () => setOpen(false, 'imperative-action'),
  unmount,
}
usePopupActionsRef(() => props.actionsRef, actions)

defineExpose(actions)
</script>

<template>
  <slot :open="open" :payload="payload" />
</template>
