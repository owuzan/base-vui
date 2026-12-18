import {
  computed,
  inject,
  provide,
  toValue,
  type ComputedRef,
  type InjectionKey,
  type MaybeRefOrGetter,
} from 'vue'
import type { PortalContainer } from './Portal.vue'

const PortalKeepMountedKey: InjectionKey<ComputedRef<boolean>> = Symbol(
  'vue-base:portal-keep-mounted',
)

/** Called by a component's Portal part to share its `keepMounted` prop with the popup inside. */
export function providePortalKeepMounted(keepMounted: MaybeRefOrGetter<boolean | undefined>) {
  const value = computed(() => !!toValue(keepMounted))
  provide(PortalKeepMountedKey, value)
  return value
}

export function usePortalKeepMounted(): ComputedRef<boolean> {
  return inject(
    PortalKeepMountedKey,
    computed(() => false),
  )
}

export interface PopupPortalProps {
  /** Element (or selector) to render into. Defaults to `document.body`. */
  container?: PortalContainer
  /** Keep the popup in the DOM (hidden) while closed. */
  keepMounted?: boolean
}

/** Shared body of every popup `*.Portal` part: returns whether to render the Portal. */
export function usePopupPortal(props: PopupPortalProps, mounted: () => boolean) {
  const keepMounted = providePortalKeepMounted(() => props.keepMounted)
  return computed(() => mounted() || keepMounted.value)
}
