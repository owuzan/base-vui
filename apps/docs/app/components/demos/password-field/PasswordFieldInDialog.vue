<script setup lang="ts">
import {
  createToastManager,
  Dialog,
  Field,
  Form,
  PasswordField,
  Toast,
  useToastManager,
  type ToastObject,
} from 'base-vui'
import { PhEye, PhEyeSlash, PhSparkle, PhX } from '@phosphor-icons/vue'
import { defineComponent, ref, type SlotsType } from 'vue'

const toastManager = createToastManager()
const open = ref(false)
const newPassword = ref('')
const revealed = ref(false)

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*?'

function generate() {
  const bytes = crypto.getRandomValues(new Uint8Array(20))
  newPassword.value = Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join('')
  revealed.value = true
  toastManager.add({
    title: 'Strong password generated',
    description: 'Save it in your password manager before you continue.',
    actionProps: {
      children: 'Copy',
      onClick() {
        navigator.clipboard?.writeText(newPassword.value).catch(() => {})
      },
    },
  })
}

function save() {
  open.value = false
  newPassword.value = ''
  revealed.value = false
  toastManager.add({ type: 'success', title: 'Password updated' })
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
    <Dialog.Root v-model:open="open">
      <Dialog.Trigger class="button">Change password</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup">
          <Form class="password-field-dialog-form" @form-submit="save">
            <div class="dialog-header">
              <Dialog.Title class="dialog-title">Change password</Dialog.Title>
              <Dialog.Description class="dialog-description">
                You stay signed in on this device.
              </Dialog.Description>
            </div>
            <div class="dialog-body">
              <Field.Root name="current" class="field">
                <Field.Label class="field-label">Current password</Field.Label>
                <PasswordField.Root>
                  <PasswordField.Group class="password-field-group">
                    <PasswordField.Input class="password-field-input" required />
                    <PasswordField.Toggle
                      class="password-field-toggle"
                      aria-label="Show current password"
                    >
                      <PasswordField.ToggleIndicator match="off" class="password-field-indicator">
                        <PhEyeSlash :size="18" />
                      </PasswordField.ToggleIndicator>
                      <PasswordField.ToggleIndicator match="on" class="password-field-indicator">
                        <PhEye :size="18" />
                      </PasswordField.ToggleIndicator>
                    </PasswordField.Toggle>
                  </PasswordField.Group>
                </PasswordField.Root>
                <Field.Error class="field-error" match="valueMissing">
                  Enter your current password.
                </Field.Error>
              </Field.Root>
              <Field.Root name="new" class="field">
                <Field.Label class="field-label">New password</Field.Label>
                <PasswordField.Root v-model:revealed="revealed">
                  <PasswordField.Group class="password-field-group">
                    <PasswordField.Input
                      v-model="newPassword"
                      class="password-field-input"
                      autocomplete="new-password"
                      required
                      minlength="12"
                    />
                    <PasswordField.Toggle
                      class="password-field-toggle"
                      aria-label="Show new password"
                    >
                      <PasswordField.ToggleIndicator match="off" class="password-field-indicator">
                        <PhEyeSlash :size="18" />
                      </PasswordField.ToggleIndicator>
                      <PasswordField.ToggleIndicator match="on" class="password-field-indicator">
                        <PhEye :size="18" />
                      </PasswordField.ToggleIndicator>
                    </PasswordField.Toggle>
                  </PasswordField.Group>
                </PasswordField.Root>
                <Field.Error class="field-error" match="valueMissing">
                  Enter a new password.
                </Field.Error>
                <Field.Error class="field-error" match="tooShort">
                  Use at least 12 characters.
                </Field.Error>
              </Field.Root>
            </div>
            <div class="dialog-footer">
              <button
                type="button"
                class="button password-field-generate"
                data-variant="ghost"
                @click="generate"
              >
                <PhSparkle :size="16" />
                Generate
              </button>
              <Dialog.Close class="button">Cancel</Dialog.Close>
              <button type="submit" class="button" data-variant="primary">Update password</button>
            </div>
          </Form>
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
              <Toast.Action class="button password-field-toast-action" data-size="sm" />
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
