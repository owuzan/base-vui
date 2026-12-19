<script setup lang="ts">
import { createToastManager, Toast } from 'base-vui-core'
import { PhX } from '@phosphor-icons/vue'
import ToastList from './ToastList.vue'

const toastManager = createToastManager()
let published = 0

function publish() {
  published += 1
  toastManager.add({
    title: published === 1 ? 'Post published' : `${published} posts published`,
    description: 'Readers can see it on your blog now.',
  })
}
</script>

<template>
  <Toast.Provider :toast-manager="toastManager">
    <button type="button" class="button" @click="publish">Publish post</button>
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
