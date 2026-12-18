<script setup lang="ts">
import { Toast, useToastManager } from '@owuzan/vue-base'
import { PhX } from '@phosphor-icons/vue'

const { toasts } = useToastManager()
</script>

<template>
  <Toast.Portal>
    <Toast.Viewport class="toast-viewport">
      <Toast.Root v-for="toast in toasts" :key="toast.id" :toast="toast" class="toast">
        <Toast.Content class="toast-content">
          <Toast.Title class="toast-title" />
          <Toast.Description class="toast-description" />
        </Toast.Content>
        <Toast.Close class="toast-close" aria-label="Dismiss notification">
          <PhX :size="12" />
        </Toast.Close>
      </Toast.Root>
    </Toast.Viewport>
  </Toast.Portal>
</template>
