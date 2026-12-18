<script setup lang="ts" generic="Payload = unknown">
import type { ComputedRef } from 'vue'
import type { AlertDialogOpenChangeDetails, AlertDialogRootActions } from './context'
import { useDialogRoot, type DialogRootBaseProps } from '../dialog/useDialogRoot'

export type AlertDialogRootProps<Payload = unknown> = DialogRootBaseProps<Payload>

export interface AlertDialogRootState<Payload = unknown> {
  open: boolean
  /** Payload of the active trigger, or the one passed to `handle.openWithPayload()`. */
  payload: Payload | undefined
}

const props = withDefaults(defineProps<AlertDialogRootProps<Payload>>(), {
  open: undefined,
  triggerId: undefined,
  defaultTriggerId: undefined,
})
const emit = defineEmits<{
  'update:open': [open: boolean]
  openChange: [open: boolean, details: AlertDialogOpenChangeDetails]
  openChangeComplete: [open: boolean]
  'update:triggerId': [triggerId: string | null]
}>()
defineSlots<{ default?: (state: AlertDialogRootState<Payload>) => unknown }>()

const { context, actions } = useDialogRoot({
  props,
  role: 'alertdialog',
  modal: true,
  dismissOnOutsidePress: false,
  callbacks: {
    onUpdateOpen: (value) => emit('update:open', value),
    onOpenChange: (value, details) => emit('openChange', value, details),
    onOpenChangeComplete: (value) => emit('openChangeComplete', value),
    onUpdateTriggerId: (value) => emit('update:triggerId', value),
  },
})
const open = context.open
const payload = context.payload as ComputedRef<Payload | undefined>

defineExpose<AlertDialogRootActions>(actions)
</script>

<template>
  <slot :open="open" :payload="payload" />
</template>
