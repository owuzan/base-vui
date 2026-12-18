import { computed, onBeforeUnmount, shallowReactive, shallowRef, watch, type Ref } from 'vue'

/** Triggers of a Root that may have several; the anchor is the active one, else the first. */
export function useTriggerRegistry() {
  const triggers = shallowReactive(new Set<HTMLElement>())
  const activeTrigger = shallowRef<HTMLElement | null>(null)

  const anchorTrigger = computed(() => {
    if (activeTrigger.value?.isConnected) return activeTrigger.value
    return triggers.values().next().value ?? null
  })

  function registerTrigger(el: HTMLElement) {
    triggers.add(el)
    return () => {
      triggers.delete(el)
      if (activeTrigger.value === el) activeTrigger.value = null
    }
  }

  return { triggers, activeTrigger, anchorTrigger, registerTrigger }
}

/** Keeps a Trigger part's element registered with its Root while mounted. */
export function useRegisteredTrigger(
  element: Ref<HTMLElement | null>,
  register: (el: HTMLElement) => () => void,
) {
  let unregister: (() => void) | undefined
  watch(
    element,
    (el) => {
      unregister?.()
      unregister = el ? register(el) : undefined
    },
    { immediate: true },
  )
  onBeforeUnmount(() => unregister?.())
}
