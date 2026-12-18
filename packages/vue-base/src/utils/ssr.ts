import { getCurrentInstance, onMounted, shallowRef, type ShallowRef } from 'vue'

/** True in a browser, false while rendering on the server. */
export const isClient = typeof window !== 'undefined' && typeof document !== 'undefined'

/**
 * Whether client-only markup (portals, measured layout) may render. False on the server and
 * during hydration until the component mounts, so the first client render matches the server
 * HTML; true right away for components created on the client.
 */
export function useClientOnlyReady(): Readonly<ShallowRef<boolean>> {
  // A component being hydrated already has its DOM node assigned before setup runs.
  const hydrating = !!getCurrentInstance()?.vnode.el
  const ready = shallowRef(isClient && !hydrating)
  if (!ready.value) onMounted(() => (ready.value = true))
  return ready
}
