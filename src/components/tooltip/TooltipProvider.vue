<script setup lang="ts">
import { shallowRef } from 'vue'
import { provideTooltipProviderContext, type TooltipGroupMember } from './context'

export interface TooltipProviderProps {
  /** Open delay in ms for tooltips in the group (a Trigger's own `delay` wins). */
  delay?: number
  /** Close delay in ms for tooltips in the group (a Trigger's own `closeDelay` wins). */
  closeDelay?: number
  /** How long after a tooltip closes that another one still opens instantly, in ms. */
  timeout?: number
}

export type TooltipProviderState = Record<string, never>

const props = withDefaults(defineProps<TooltipProviderProps>(), {
  delay: undefined,
  closeDelay: undefined,
  timeout: 400,
})

const current = shallowRef<TooltipGroupMember | null>(null)
let lastClosedAt = -Infinity

provideTooltipProviderContext({
  delay: () => props.delay,
  closeDelay: () => props.closeDelay,
  isInstantPhase: (member) =>
    (!!current.value && current.value !== member) ||
    performance.now() - lastClosedAt <= props.timeout,
  onOpen: (member) => {
    const previous = current.value
    current.value = member
    if (previous && previous !== member) previous.close()
  },
  onClose: (member) => {
    if (current.value === member) current.value = null
    lastClosedAt = performance.now()
  },
})
</script>

<template>
  <slot />
</template>
