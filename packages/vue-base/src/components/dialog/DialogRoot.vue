<script setup lang="ts" generic="Payload = unknown">
import type { ComputedRef } from 'vue'
import type { DialogModal, DialogOpenChangeDetails, DialogRootActions } from './context'
import { useDialogRoot, type DialogRootBaseProps } from './useDialogRoot'

export interface DialogRootProps<Payload = unknown> extends DialogRootBaseProps<Payload> {
  /**
   * `true` traps focus, locks scroll and hides outside content; `'trap-focus'` traps focus and
   * hides outside content from assistive technology, but leaves page scroll unlocked.
   */
  modal?: DialogModal
  /**
   * Whether pressing outside the popup should not close the dialog. For non-modal dialogs, this
   * also keeps it open when focus moves outside.
   */
  disablePointerDismissal?: boolean
}

export interface DialogRootState<Payload = unknown> {
  open: boolean
  /** Payload of the active trigger, or the one passed to `handle.openWithPayload()`. */
  payload: Payload | undefined
}

const props = withDefaults(defineProps<DialogRootProps<Payload>>(), {
  open: undefined,
  triggerId: undefined,
  defaultTriggerId: undefined,
  modal: true,
})
const emit = defineEmits<{
  'update:open': [open: boolean]
  openChange: [open: boolean, details: DialogOpenChangeDetails]
  openChangeComplete: [open: boolean]
  'update:triggerId': [triggerId: string | null]
}>()
defineSlots<{ default?: (state: DialogRootState<Payload>) => unknown }>()

const { context, actions } = useDialogRoot({
  props,
  role: 'dialog',
  modal: () => props.modal,
  dismissOnOutsidePress: () => !props.disablePointerDismissal,
  callbacks: {
    onUpdateOpen: (value) => emit('update:open', value),
    onOpenChange: (value, details) => emit('openChange', value, details),
    onOpenChangeComplete: (value) => emit('openChangeComplete', value),
    onUpdateTriggerId: (value) => emit('update:triggerId', value),
  },
})
const open = context.open
const payload = context.payload as ComputedRef<Payload | undefined>

defineExpose<DialogRootActions>(actions)
</script>

<template>
  <slot :open="open" :payload="payload" />
</template>
