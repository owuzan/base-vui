import {
  computed,
  defineComponent,
  h,
  inject,
  onScopeDispose,
  provide,
  shallowReactive,
  shallowRef,
  type Component,
  watch,
  type InjectionKey,
  type Ref,
  type ShallowRef,
} from 'vue'

export interface PopupHandleActions {
  /** Opens the popup anchored to `trigger` (or the default trigger when omitted). */
  open: (trigger: HTMLElement | undefined) => void
  close: () => void
  isOpen: () => boolean
}

/** Shared between a Root and its triggers, which may live outside it (detached triggers). */
export interface PopupStore {
  context: ShallowRef<unknown>
  actions: ShallowRef<PopupHandleActions | null>
  /** Trigger elements by their `id`. */
  ids: Map<string, HTMLElement>
  payloads: Map<HTMLElement, () => unknown>
}

export interface PopupHandle<Payload = unknown> {
  /** Opens the popup, anchored to the trigger with this id when given. */
  open: (triggerId?: string | null) => void
  close: () => void
  readonly isOpen: boolean
  /** @internal */
  readonly store: PopupStore
  /** @internal Type marker for the payload passed by triggers. */
  readonly __payload?: Payload
}

export function createPopupStore(): PopupStore {
  return {
    context: shallowRef(null),
    actions: shallowRef(null),
    ids: shallowReactive(new Map()),
    payloads: shallowReactive(new Map()),
  }
}

/**
 * Connects a `Root` with detached triggers and opens or closes it imperatively. With an
 * `anchoredName`, `open(id)` throws for an unknown trigger id like Base UI's anchored popups.
 */
export class PopupHandleBase<Payload = unknown> implements PopupHandle<Payload> {
  /** @internal */
  readonly store: PopupStore = createPopupStore()
  /** @internal Type marker for the payload passed by triggers. */
  declare readonly __payload?: Payload
  constructor(private readonly anchoredName?: string) {}

  /** Opens the popup, anchored to the trigger with this id when given. */
  open(triggerId: string | null = null) {
    const actions = this.store.actions.value
    if (!actions) return
    const trigger = triggerId ? this.store.ids.get(triggerId) : undefined
    if (triggerId && !trigger && this.anchoredName) {
      throw new Error(
        `[vue-base] ${this.anchoredName}Handle.open() was called with the trigger id "${triggerId}", ` +
          'but no matching trigger is registered with this handle.',
      )
    }
    actions.open(trigger)
  }

  close() {
    this.store.actions.value?.close()
  }

  /** Whether the popup is open. `false` while no `Root` is attached. */
  get isOpen() {
    return !!this.store.actions.value?.isOpen()
  }
}

export function createPopupHandle<Payload = unknown>(anchoredName?: string): PopupHandle<Payload> {
  return new PopupHandleBase<Payload>(anchoredName)
}

/** Root side of a handle: publishes the context and actions and resolves the active payload. */
export function usePopupHandleRoot(options: {
  store: PopupStore
  context: unknown
  actions: PopupHandleActions
  activeTrigger: () => HTMLElement | null
}) {
  const { store } = options
  store.context.value = options.context
  store.actions.value = options.actions
  onScopeDispose(() => {
    if (store.context.value === options.context) {
      store.context.value = null
      store.actions.value = null
    }
  })
  const payload = computed(() => {
    const trigger = options.activeTrigger()
    return trigger ? store.payloads.get(trigger)?.() : undefined
  })
  return payload
}

/** Trigger side: records the trigger's `id` and `payload` in the store while mounted. */
export function useHandleTrigger(
  store: PopupStore,
  element: Ref<HTMLElement | null>,
  id: () => string | undefined,
  payload: () => unknown,
) {
  watch(
    [element, id],
    ([el, ownId], _, onCleanup) => {
      if (!el) return
      store.payloads.set(el, payload)
      if (ownId) store.ids.set(ownId, el)
      onCleanup(() => {
        store.payloads.delete(el)
        if (ownId && store.ids.get(ownId) === el) store.ids.delete(ownId)
      })
    },
    { immediate: true },
  )
}

/**
 * Lets a Trigger part render outside its Root when given a `handle`: the Root context is
 * provided from the handle once a Root using it is mounted.
 */
export function withHandleContext<T extends Component>(trigger: T, key: InjectionKey<unknown>): T {
  return defineComponent({
    name: (trigger as { name?: string }).name,
    inheritAttrs: false,
    setup(_, { attrs, slots }) {
      const injected = inject(key, null)
      const handle = attrs.handle as PopupHandle | undefined
      if (!injected && handle) {
        const context = handle.store.context
        provide(
          key,
          new Proxy({}, { get: (_target, prop) => Reflect.get(context.value as object, prop) }),
        )
      }
      return () => {
        if (!injected && handle && !handle.store.context.value) return null
        return h(trigger, attrs, slots)
      }
    },
  }) as unknown as T
}

/** Syncs a Root's active trigger with the `triggerId` / `defaultTriggerId` props. */
export function useActiveTriggerId(options: {
  store: PopupStore
  activeTrigger: ShallowRef<HTMLElement | null>
  triggerId: () => string | null | undefined
  defaultTriggerId: string | null | undefined
  onChange: (id: string | null) => void
}) {
  const { store, activeTrigger } = options
  let uncontrolled = options.defaultTriggerId ?? null
  const wanted = () => {
    const controlled = options.triggerId()
    return controlled !== undefined ? controlled : uncontrolled
  }
  const idOf = (el: HTMLElement | null) => {
    if (!el) return null
    for (const [id, trigger] of store.ids) if (trigger === el) return id
    return null
  }
  watch(
    () => {
      const id = wanted()
      return id ? (store.ids.get(id) ?? null) : null
    },
    (el) => {
      if (el && activeTrigger.value !== el) activeTrigger.value = el
    },
    { immediate: true },
  )
  watch(activeTrigger, (el) => {
    const id = idOf(el)
    if (!el || id === wanted()) return
    uncontrolled = id
    options.onChange(id)
  })
}
