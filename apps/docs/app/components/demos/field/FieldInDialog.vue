<script setup lang="ts">
import {
  createToastManager,
  Dialog,
  Field,
  Form,
  Select,
  Toast,
  useToastManager,
  type FormErrors,
  type ToastObject,
} from 'base-vui'
import { PhCaretUpDown, PhCheck, PhX } from '@phosphor-icons/vue'
import { defineComponent, ref, type SlotsType } from 'vue'

const toastManager = createToastManager()
const roles = { viewer: 'Viewer', editor: 'Editor', admin: 'Admin' }
const members = ['ada@acme.dev', 'grace@acme.dev']

const email = ref('')
const role = ref<keyof typeof roles>('editor')
const errors = ref<FormErrors>({})
const sending = ref(false)

function validateEmail(value: unknown) {
  const address = String(value ?? '').trim()
  if (!address) return 'Enter an email address.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return 'Enter a valid email address.'
  return null
}

async function invite(values: Record<string, unknown>) {
  const address = String(values.email).trim().toLowerCase()
  sending.value = true
  await new Promise((resolve) => setTimeout(resolve, 500))
  sending.value = false
  if (members.includes(address)) {
    errors.value = { email: `${address} is already on the team.` }
    return
  }
  members.push(address)
  email.value = ''
  toastManager.add({
    type: 'success',
    title: 'Invitation sent',
    description: `${address} joins as ${roles[role.value].toLowerCase()}.`,
  })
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
    <Dialog.Root>
      <Dialog.Trigger class="button">Invite teammates</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Invite teammates</Dialog.Title>
            <Dialog.Description class="dialog-description">
              Send as many invites as you need. Ada is already a member.
            </Dialog.Description>
          </div>
          <Form :errors @form-submit="invite">
            <div class="dialog-body">
              <Field.Root name="email" :validate="validateEmail" class="field">
                <Field.Label class="field-label">Email</Field.Label>
                <Field.Control
                  v-model="email"
                  inputmode="email"
                  autocomplete="off"
                  placeholder="name@acme.dev"
                  class="input"
                />
                <Field.Error class="field-error" />
              </Field.Root>
              <Field.Root name="role" class="field">
                <Field.Label :native-label="false" as="div" class="field-label">Role</Field.Label>
                <Select.Root v-model="role" :items="roles">
                  <Select.Trigger class="select-trigger">
                    <Select.Value class="select-value" />
                    <Select.Icon class="select-icon"><PhCaretUpDown :size="16" /></Select.Icon>
                  </Select.Trigger>
                  <Select.Portal>
                    <Select.Positioner class="positioner">
                      <Select.Popup class="popup select-popup">
                        <Select.List class="select-list">
                          <Select.Item
                            v-for="(label, value) in roles"
                            :key="value"
                            :value
                            class="popup-item"
                          >
                            <Select.ItemText>{{ label }}</Select.ItemText>
                            <Select.ItemIndicator class="popup-item-indicator">
                              <PhCheck :size="16" />
                            </Select.ItemIndicator>
                          </Select.Item>
                        </Select.List>
                      </Select.Popup>
                    </Select.Positioner>
                  </Select.Portal>
                </Select.Root>
                <Field.Description class="field-description">
                  Admins can manage billing and members.
                </Field.Description>
              </Field.Root>
            </div>
            <div class="dialog-footer">
              <Dialog.Close type="button" class="button">Done</Dialog.Close>
              <button type="submit" class="button" data-variant="primary" :disabled="sending">
                {{ sending ? 'Sending…' : 'Send invite' }}
              </button>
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
