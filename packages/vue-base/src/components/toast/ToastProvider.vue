<script setup lang="ts">
import { computed, onScopeDispose, watch } from 'vue'
import { isClient, useEventListener } from '../../utils'
import { provideToastProviderContext, type ToastLayout } from './context'
import { connectToastManager, ToastStore, type ToastManager } from './store'

export interface ToastProviderProps {
  /** Maximum number of toasts shown at once; older ones get `data-limited` and `inert`. */
  limit?: number
  /** Default auto-dismiss delay in ms. `0` disables it. */
  timeout?: number
  /** A global manager created with `createToastManager()`, with any toast `data` type. */
  toastManager?: ToastManager<any> // eslint-disable-line @typescript-eslint/no-explicit-any
}

export type ToastProviderState = Record<string, never>

const props = withDefaults(defineProps<ToastProviderProps>(), { limit: 3, timeout: 5000 })

const store = new ToastStore(
  () => props.timeout,
  () => props.limit,
)

const layout = computed(() => {
  const result = new Map<string, ToastLayout>()
  let visibleIndex = 0
  let offsetY = 0
  store.toasts.value.forEach((toast, domIndex) => {
    const ending = toast.transitionStatus === 'ending'
    result.set(toast.id, { domIndex, visibleIndex: ending ? -1 : visibleIndex, offsetY })
    offsetY += toast.height || 0
    if (!ending) visibleIndex++
  })
  return result
})

watch(
  () => props.limit,
  () => store.applyLimited(),
)

watch(
  () =>
    store.hovering.value ||
    store.focused.value ||
    store.touchPaused.value ||
    !store.windowFocused.value,
  (paused) => store.setPaused(paused),
  { immediate: true },
)

useEventListener(
  () => window,
  'blur',
  () => (store.windowFocused.value = false),
)
useEventListener(
  () => window,
  'focus',
  () => (store.windowFocused.value = true),
)

// Not on the server: the subscription would never be cleaned up and a module-level manager would
// keep every request's store alive.
if (isClient) {
  watch(
    () => props.toastManager,
    (manager, _, onCleanup) => {
      if (manager) onCleanup(connectToastManager(manager, store))
    },
    { immediate: true },
  )
}

onScopeDispose(() => store.dispose())

provideToastProviderContext({
  store,
  expanded: computed(() => store.hovering.value || store.focused.value),
  layout,
})
</script>

<template>
  <slot />
</template>
