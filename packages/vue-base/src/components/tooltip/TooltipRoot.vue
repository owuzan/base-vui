<script setup lang="ts" generic="Payload = unknown">
import { computed, ref, shallowRef, watch, type ComputedRef } from 'vue'
import type { VirtualElement } from '@floating-ui/vue'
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
import { useTransitionStatus } from '../../internal/transition'
import { useControllableState, useId } from '../../utils'
import {
  provideTooltipRootContext,
  useTooltipProviderContext,
  type TooltipGroupMember,
  type TooltipInstantType,
  type TooltipOpenChangeDetails,
  type TooltipOpenChangeReason,
  type TrackCursorAxis,
} from './context'

export interface TooltipRootProps<Payload = unknown> {
  /** Whether the tooltip is open (controlled). Use with `v-model:open`. */
  open?: boolean
  /** Whether the tooltip is initially open (uncontrolled). */
  defaultOpen?: boolean
  /** Connects detached triggers created with `createHandle()` and opens it imperatively. */
  handle?: PopupHandle<Payload>
  /** Id of the trigger the popup is anchored to (controlled, `v-model:trigger-id`). */
  triggerId?: string | null
  /** Id of the trigger an initially open popup is anchored to (uncontrolled). */
  defaultTriggerId?: string | null
  /** Prevents the tooltip from opening and closes it if open. */
  disabled?: boolean
  /** Closes the tooltip as soon as the pointer leaves the trigger, even towards the popup. */
  disableHoverablePopup?: boolean
  /** Make the tooltip follow the cursor along an axis of the trigger. */
  trackCursorAxis?: TrackCursorAxis
  /** Receives the imperative `{ close, unmount }` actions: a ref, or a callback in templates. */
  actionsRef?: PopupActionsRef
}

export type TooltipRootActions = PopupRootActions

export interface TooltipRootState<Payload = unknown> {
  open: boolean
  /** Payload of the active trigger. */
  payload: Payload | undefined
}

const props = withDefaults(defineProps<TooltipRootProps<Payload>>(), {
  open: undefined,
  defaultOpen: false,
  triggerId: undefined,
  defaultTriggerId: undefined,
  trackCursorAxis: 'none',
  actionsRef: undefined,
})

const emit = defineEmits<{
  'update:open': [open: boolean]
  openChange: [open: boolean, details: TooltipOpenChangeDetails]
  openChangeComplete: [open: boolean]
  'update:triggerId': [triggerId: string | null]
}>()

defineSlots<{ default?: (state: TooltipRootState<Payload>) => unknown }>()

const open = useControllableState({
  prop: () => props.open,
  defaultProp: props.defaultOpen,
  onChange: (value) => emit('update:open', value),
})

const provider = useTooltipProviderContext()
const popupEl = shallowRef<HTMLElement | null>(null)
const positionerEl = shallowRef<HTMLElement | null>(null)
const { triggers, activeTrigger, anchorTrigger, registerTrigger } = useTriggerRegistry()
const instant = ref<TooltipInstantType>()
const popupId = useId(undefined, 'tooltip-popup')
const cursor = ref<{ x: number; y: number } | null>(null)
const openReason = ref<TooltipOpenChangeReason | null>(null)

const member: TooltipGroupMember = {
  close: () => setOpen(false, 'none'),
}

const openChange = usePopupOpenChange<TooltipOpenChangeReason>({
  anchorTrigger: () => anchorTrigger.value,
  emit: (value, details) => emit('openChange', value, details),
})

function setOpen(
  next: boolean,
  reason: TooltipOpenChangeReason,
  event?: Event,
  trigger?: HTMLElement,
) {
  if (next && props.disabled) return
  const switchingTrigger = next && !!trigger && trigger !== anchorTrigger.value
  if (next === open.value && !switchingTrigger) return
  if (!openChange.request(next, reason, event, trigger)) return
  if (next) {
    if (trigger) activeTrigger.value = trigger
    if (reason === 'trigger-focus') instant.value = 'focus'
    else if (reason === 'trigger-hover' && provider?.isInstantPhase(member)) instant.value = 'delay'
    else if (reason === 'trigger-hover') instant.value = undefined
    provider?.onOpen(member)
  } else {
    if (reason === 'escape-key' || reason === 'trigger-press') instant.value = 'dismiss'
    else if (reason === 'none') instant.value = 'delay'
    else if (reason === 'trigger-hover' && instant.value !== 'delay') instant.value = undefined
    hover.clear()
    provider?.onClose(member)
  }
  openReason.value = reason
  open.value = next
}

const layer = useLayer({
  open,
  elements: () => [positionerEl, popupEl],
  triggers: () => [...triggers],
  kind: 'tooltip',
  onDismiss: (reason, event) => setOpen(false, reason, event),
})

const hover = useHoverInteraction({
  open: () => open.value,
  onOpenChange: (value, reason, event, trigger) => setOpen(value, reason, event, trigger),
  popupElements: () => [positionerEl.value, popupEl.value].filter((el) => !!el),
  activeTrigger: () => anchorTrigger.value,
  layer,
  hoverable: () => !props.disableHoverablePopup && props.trackCursorAxis !== 'both',
})

watch(
  [() => props.disabled, open],
  ([disabled, isOpen]) => {
    if (disabled && isOpen) setOpen(false, 'disabled')
  },
  { immediate: true },
)

const cursorAnchor = computed(() => {
  const trigger = anchorTrigger.value
  const point = cursor.value
  const axis = props.trackCursorAxis
  if (!trigger || axis === 'none') return trigger
  const virtual: VirtualElement = {
    contextElement: trigger,
    getBoundingClientRect: () => {
      const rect = trigger.getBoundingClientRect()
      if (!point) return rect
      const trackX = axis === 'x' || axis === 'both'
      const trackY = axis === 'y' || axis === 'both'
      return new DOMRect(
        trackX ? point.x : rect.x,
        trackY ? point.y : rect.y,
        trackX ? 0 : rect.width,
        trackY ? 0 : rect.height,
      )
    },
  }
  return virtual
})

const { mounted, transitionAttrs, transitionStatus, unmount } = useTransitionStatus(open, popupEl, {
  onComplete: (value) => emit('openChangeComplete', value),
  preventUnmount: openChange.preventUnmount,
})

const store = props.handle?.store ?? createPopupStore()

const context = provideTooltipRootContext({
  open,
  setOpen,
  store,
  disabled: () => !!props.disabled,
  openReason,
  mounted,
  transitionAttrs,
  transitionStatus,
  instant,
  anchorTrigger,
  cursorAnchor,
  trackCursorAxis: () => props.trackCursorAxis,
  setCursor: (x, y) => (cursor.value = { x, y }),
  registerTrigger,
  popupEl,
  positionerEl,
  popupId,
  provider,
  member,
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

const actions: TooltipRootActions = {
  close: () => setOpen(false, 'imperative-action'),
  unmount,
}
usePopupActionsRef(() => props.actionsRef, actions)

defineExpose(actions)
</script>

<template>
  <slot :open="open" :payload="payload" />
</template>
