<script setup lang="ts">
import { provide } from 'vue'
import { CSPContextKey } from './context'

export interface CSPProviderProps {
  /** Nonce applied to inline `<style>` and `<script>` elements rendered by components. */
  nonce?: string
  /** Stops components from rendering inline `<style>` elements. */
  disableStyleElements?: boolean
}

export type CSPProviderState = Record<string, never>

const props = defineProps<CSPProviderProps>()

provide(CSPContextKey, {
  nonce: () => props.nonce,
  disableStyleElements: () => props.disableStyleElements,
})
</script>

<template>
  <slot />
</template>
