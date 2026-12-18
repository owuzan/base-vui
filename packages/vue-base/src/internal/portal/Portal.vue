<script setup lang="ts">
export type PortalContainer = string | HTMLElement | ShadowRoot | null | undefined

export interface PortalProps {
  /** Target to teleport into. Defaults to `document.body`. */
  container?: PortalContainer
  /** Render in place instead of teleporting. */
  disabled?: boolean
}

defineProps<PortalProps>()
</script>

<template>
  <Teleport :to="container || 'body'" :disabled="disabled">
    <slot />
  </Teleport>
</template>
