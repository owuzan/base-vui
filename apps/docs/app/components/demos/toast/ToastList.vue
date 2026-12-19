<script setup lang="ts">
import { useToastManager, type ToastObject } from 'base-vui'

defineSlots<{ default(props: { toasts: ToastObject[] }): unknown }>()

const { toasts } = useToastManager()
</script>

<template>
  <slot :toasts />
</template>
