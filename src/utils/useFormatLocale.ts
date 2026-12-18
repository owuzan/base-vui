import {
  computed,
  getCurrentInstance,
  inject,
  onMounted,
  shallowRef,
  ssrContextKey,
  toValue,
  type ComputedRef,
  type MaybeRefOrGetter,
} from 'vue'

/**
 * The `locale` to format with: the given one, otherwise `en-US` while server rendering and
 * hydrating (so server and client markup match) and the runtime locale (`undefined`) after.
 */
export function useFormatLocale(
  locale: MaybeRefOrGetter<Intl.LocalesArgument>,
): ComputedRef<Intl.LocalesArgument> {
  const instance = getCurrentInstance()
  // During hydration Vue assigns the existing DOM node to the vnode before setup runs.
  const beforeHydration = shallowRef(
    !!instance && (inject(ssrContextKey, null) != null || instance.vnode.el != null),
  )
  if (beforeHydration.value) onMounted(() => (beforeHydration.value = false))
  return computed(() => toValue(locale) ?? (beforeHydration.value ? 'en-US' : undefined))
}
