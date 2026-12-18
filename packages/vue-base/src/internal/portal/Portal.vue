<script setup lang="ts">
import { useClientOnlyReady } from '../../utils/ssr'

export type PortalContainer = string | HTMLElement | ShadowRoot | null | undefined

export interface PortalProps {
  /** Target to teleport into. Defaults to `document.body`. */
  container?: PortalContainer
  /** Render in place instead of teleporting. */
  disabled?: boolean
}

defineProps<PortalProps>()

// Teleported content is rendered after hydration only: the server has no `body` to render into.
const ready = useClientOnlyReady()
</script>

<template>
  <Teleport v-if="disabled || ready" :to="container || 'body'" :disabled="disabled">
    <slot />
  </Teleport>
</template>
