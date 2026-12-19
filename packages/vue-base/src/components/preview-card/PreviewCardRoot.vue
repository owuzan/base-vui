<script setup lang="ts" generic="Payload = unknown">
import { computed, ref, shallowRef, type ComputedRef } from 'vue'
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
import { useControllableState } from '../../utils'
import {
  providePreviewCardRootContext,
  type PreviewCardInstantType,
  type PreviewCardOpenChangeDetails,
  type PreviewCardOpenChangeReason,
} from './context'
import { createInlineAnchor } from './inlineAnchor'

export interface PreviewCardRootProps<Payload = unknown> {
  /** Whether the preview card is open (controlled). Use with `v-model:open`. */
  open?: boolean
  /** Whether the preview card is initially open (uncontrolled). */
  defaultOpen?: boolean
  /** Connects detached triggers created with `createHandle()` and opens it imperatively. */
  handle?: PopupHandle<Payload>
  /** Id of the trigger the popup is anchored to (controlled, `v-model:trigger-id`). */
  triggerId?: string | null
  /** Id of the trigger an initially open popup is anchored to (uncontrolled). */
  defaultTriggerId?: string | null
  /** Receives the imperative `{ close, unmount }` actions: a ref, or a callback in templates. */
  actionsRef?: PopupActionsRef
}

export interface PreviewCardRootState<Payload = unknown> {
  open: boolean
  /** Payload of the active trigger. */
  payload: Payload | undefined
}

export type PreviewCardRootActions = PopupRootActions

const props = withDefaults(defineProps<PreviewCardRootProps<Payload>>(), {
  open: undefined,
  defaultOpen: false,
  triggerId: undefined,
  defaultTriggerId: undefined,
  actionsRef: undefined,
})

const emit = defineEmits<{
  'update:open': [open: boolean]
  openChange: [open: boolean, details: PreviewCardOpenChangeDetails]
  openChangeComplete: [open: boolean]
  'update:triggerId': [triggerId: string | null]
}>()

defineSlots<{ default?: (state: PreviewCardRootState<Payload>) => unknown }>()

const open = useControllableState({
  prop: () => props.open,
  defaultProp: props.defaultOpen,
  onChange: (value) => emit('update:open', value),
})

const popupEl = shallowRef<HTMLElement | null>(null)
const positionerEl = shallowRef<HTMLElement | null>(null)
const { triggers, activeTrigger, anchorTrigger, registerTrigger } = useTriggerRegistry()
const instant = ref<PreviewCardInstantType>()
const inlineAnchor = shallowRef<VirtualElement | null>(null)

const anchor = computed(() => {
  const trigger = anchorTrigger.value
  const inline = inlineAnchor.value
  return inline && inline.contextElement === trigger ? inline : trigger
})

const openChange = usePopupOpenChange<PreviewCardOpenChangeReason>({
  anchorTrigger: () => anchorTrigger.value,
  emit: (value, details) => emit('openChange', value, details),
})

function setOpen(
  next: boolean,
  reason: PreviewCardOpenChangeReason,
  event?: Event,
  trigger?: HTMLElement,
) {
  const switchingTrigger = next && !!trigger && trigger !== anchorTrigger.value
  if (next === open.value && !switchingTrigger) return
  if (!openChange.request(next, reason, event, trigger)) return
  if (next && trigger) activeTrigger.value = trigger
  if (next && reason === 'trigger-hover' && trigger && event instanceof MouseEvent) {
    inlineAnchor.value = createInlineAnchor(trigger, event.clientX, event.clientY)
  } else if (next && trigger) {
    inlineAnchor.value = null
  }
  if (next && reason === 'trigger-focus') instant.value = 'focus'
  else if (!next && (reason === 'trigger-press' || reason === 'escape-key'))
    instant.value = 'dismiss'
  else if (reason === 'trigger-hover') instant.value = undefined
  if (!next) hover.clear()
  open.value = next
}

const layer = useLayer({
  open,
  elements: () => [positionerEl, popupEl],
  triggers: () => [...triggers],
  kind: 'preview-card',
  onDismiss: (reason, event) => setOpen(false, reason, event),
})

const hover = useHoverInteraction({
  open: () => open.value,
  onOpenChange: (value, reason, event, trigger) => setOpen(value, reason, event, trigger),
  popupElements: () => [positionerEl.value, popupEl.value].filter((el) => !!el),
  activeTrigger: () => anchorTrigger.value,
  layer,
  triggers: () => triggers,
})

const { mounted, transitionAttrs, transitionStatus, unmount } = useTransitionStatus(open, popupEl, {
  onComplete: (value) => {
    if (!value) inlineAnchor.value = null
    emit('openChangeComplete', value)
  },
  preventUnmount: openChange.preventUnmount,
})

const store = props.handle?.store ?? createPopupStore()

const context = providePreviewCardRootContext({
  open,
  setOpen,
  store,
  mounted,
  transitionAttrs,
  transitionStatus,
  instant,
  anchorTrigger,
  anchor,
  registerTrigger,
  popupEl,
  positionerEl,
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

const actions: PreviewCardRootActions = {
  close: () => setOpen(false, 'imperative-action'),
  unmount,
}
usePopupActionsRef(() => props.actionsRef, actions)

defineExpose(actions)
</script>

<template>
  <slot :open="open" :payload="payload" />
</template>
