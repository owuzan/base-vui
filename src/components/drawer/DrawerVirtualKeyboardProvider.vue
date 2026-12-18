<script setup lang="ts">
import { ref } from 'vue'
import { provideVirtualKeyboardContext } from './context'

defineSlots<{ default?: (state: { inset: number }) => unknown }>()

const inset = ref(0)
provideVirtualKeyboardContext({ inset })
</script>

<template>
  <slot :inset="inset" />
</template>
