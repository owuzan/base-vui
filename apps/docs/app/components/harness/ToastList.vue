<script setup lang="ts">
import { Toast, useToastManager } from '@owuzan/vue-base'

const { toasts } = useToastManager()
</script>

<template>
  <Toast.Root v-for="toast in toasts" :key="toast.id" :toast="toast">
    <Toast.Content>
      <Toast.Title />
      <Toast.Description />
      <Toast.Close aria-label="Dismiss">×</Toast.Close>
    </Toast.Content>
  </Toast.Root>
</template>
