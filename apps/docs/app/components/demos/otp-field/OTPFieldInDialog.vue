<script setup lang="ts">
import {
  createToastManager,
  Dialog,
  OTPField,
  Toast,
  useToastManager,
  type ToastObject,
} from 'base-vui'
import { PhX } from '@phosphor-icons/vue'
import { defineComponent, ref, useId, useTemplateRef, type SlotsType } from 'vue'

const id = useId()
const toastManager = createToastManager()
const open = ref(false)
const code = ref('')
const verified = ref(false)
const otp = useTemplateRef('otp')

function resend() {
  code.value = ''
  otp.value?.input?.focus()
  toastManager.add({ title: 'New code sent', description: 'Check the text message ending in 42.' })
}

function verify() {
  open.value = false
  verified.value = true
  toastManager.add({ type: 'success', title: 'Device verified', description: 'MacBook Pro' })
}

function onOpenChange(next: boolean) {
  if (next) code.value = ''
}

const ToastList = defineComponent({
  slots: Object as SlotsType<{ default: { toasts: ToastObject[] } }>,
  setup(_, { slots }) {
    const { toasts } = useToastManager()
    return () => slots.default({ toasts: toasts.value })
  },
})
</script>

<template>
  <Toast.Provider :toast-manager="toastManager">
    <Dialog.Root v-model:open="open" @open-change="onOpenChange">
      <Dialog.Trigger class="button">{{
        verified ? 'Verify another device' : 'Verify this device'
      }}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Two-step verification</Dialog.Title>
            <Dialog.Description class="dialog-description">
              We texted a 6-digit code to your phone ending in 42.
            </Dialog.Description>
          </div>
          <div class="dialog-body">
            <div class="otp-field-stack">
              <label :for="id" class="field-label">Code</label>
              <OTPField.Root
                :id
                ref="otp"
                v-model="code"
                :length="6"
                class="otp-field"
                @value-complete="verify"
              >
                <OTPField.Input class="otp-field-input" />
                <OTPField.Input
                  v-for="n in 5"
                  :key="n"
                  class="otp-field-input"
                  :aria-label="`Character ${n + 1} of 6`"
                />
              </OTPField.Root>
            </div>
          </div>
          <div class="dialog-footer">
            <button
              type="button"
              class="button otp-field-resend"
              data-variant="ghost"
              @click="resend"
            >
              Resend code
            </button>
            <Dialog.Close class="button">Cancel</Dialog.Close>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
    <Toast.Portal>
      <Toast.Viewport class="toast-viewport">
        <ToastList v-slot="{ toasts }">
          <Toast.Root v-for="toast in toasts" :key="toast.id" :toast class="toast">
            <Toast.Content class="toast-content">
              <Toast.Title class="toast-title" />
              <Toast.Description class="toast-description" />
            </Toast.Content>
            <Toast.Close class="toast-close" aria-label="Dismiss notification">
              <PhX :size="12" />
            </Toast.Close>
          </Toast.Root>
        </ToastList>
      </Toast.Viewport>
    </Toast.Portal>
  </Toast.Provider>
</template>
