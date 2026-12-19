<script setup lang="ts">
import { useToastManager, type ToastObject } from 'base-vui-core'

defineSlots<{ default(props: { toasts: ToastObject[] }): unknown }>()

const { toasts } = useToastManager()
</script>

<template>
  <slot :toasts />
</template>
