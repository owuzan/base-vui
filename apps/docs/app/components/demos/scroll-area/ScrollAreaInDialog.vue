<script setup lang="ts">
import {
  createToastManager,
  Dialog,
  ScrollArea,
  Toast,
  useToastManager,
  type ToastObject,
} from 'base-vui'
import { PhDownloadSimple, PhX } from '@phosphor-icons/vue'
import { defineComponent, ref, type SlotsType } from 'vue'

const sections = [
  {
    title: '1. Your account',
    body: 'You are responsible for the activity on your account and for keeping your credentials safe. Tell us right away if you suspect someone else has access to it.',
  },
  {
    title: '2. Acceptable use',
    body: 'Do not use the service to send spam, mine cryptocurrency, run open proxies or host content you do not have the rights to. We may pause deployments that put other customers at risk.',
  },
  {
    title: '3. Billing',
    body: 'Paid plans renew every month. Usage above the included limits is billed at the end of each cycle, and you can set spending alerts from the team settings.',
  },
  {
    title: '4. Data',
    body: 'Your code and build output stay yours. We keep logs for 30 days and backups for 90 days, after which they are deleted from every region.',
  },
  {
    title: '5. Changes to these terms',
    body: 'We announce material changes by email at least 30 days before they take effect. Continuing to use the service after that date means you accept them.',
  },
]

const accepted = ref(false)
const toastManager = createToastManager()

function download() {
  toastManager.add({ title: 'Download started', description: 'terms-of-service.pdf (84 KB)' })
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
      <Dialog.Trigger class="button">Review terms</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup scroll-area-dialog">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Terms of service</Dialog.Title>
            <Dialog.Description class="dialog-description">
              Please read them before you continue.
            </Dialog.Description>
          </div>
          <ScrollArea.Root class="scroll-area scroll-area-dialog-scroll">
            <ScrollArea.Viewport
              class="scroll-area-viewport scroll-area-dialog-viewport"
              aria-label="Terms"
            >
              <ScrollArea.Content class="scroll-area-prose">
                <section v-for="section in sections" :key="section.title">
                  <h4>{{ section.title }}</h4>
                  <p>{{ section.body }}</p>
                </section>
              </ScrollArea.Content>
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar class="scrollbar">
              <ScrollArea.Thumb class="scrollbar-thumb" />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>
          <div class="dialog-footer">
            <button type="button" class="button" data-variant="ghost" @click="download">
              <PhDownloadSimple :size="16" />
              Download PDF
            </button>
            <Dialog.Close class="button" data-variant="primary" @click="accepted = true">
              Accept
            </Dialog.Close>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
    <p class="demo-readout">
      Status:
      <output data-testid="terms-status">{{ accepted ? 'Accepted' : 'Not accepted' }}</output>
    </p>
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
