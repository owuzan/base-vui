<script setup lang="ts">
import { createToastManager, Toast, useToastManager, type ToastObject } from 'base-vui'
import { PhArchive, PhX } from '@phosphor-icons/vue'
import { defineComponent, ref, type SlotsType } from 'vue'

const toastManager = createToastManager()
const inbox = ref(['Quarterly report', 'Design review notes', 'Team offsite plan'])

function archive() {
  const subject = inbox.value.shift()
  if (!subject) return
  const id = toastManager.add({
    title: 'Conversation archived',
    description: subject,
    timeout: 10000,
    actionProps: {
      children: 'Undo',
      onClick() {
        toastManager.close(id)
        inbox.value.unshift(subject)
        toastManager.add({ title: 'Conversation restored', description: subject })
      },
    },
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
    <button type="button" class="button" :disabled="!inbox.length" @click="archive">
      <PhArchive :size="16" />
      Archive next
    </button>
    <p class="demo-readout">
      Inbox: <output data-testid="inbox">{{ inbox.length }}</output>
    </p>
    <Toast.Portal>
      <Toast.Viewport class="toast-viewport">
        <ToastList v-slot="{ toasts }">
          <Toast.Root v-for="toast in toasts" :key="toast.id" :toast class="toast">
            <Toast.Content class="toast-content toast-row">
              <div class="toast-text">
                <Toast.Title class="toast-title" />
                <Toast.Description class="toast-description" />
              </div>
              <Toast.Action class="button toast-action" data-size="sm" />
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
