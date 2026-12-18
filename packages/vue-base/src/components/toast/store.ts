import { markRaw, ref, shallowRef, type Ref, type VNode, type VNodeChild } from 'vue'
import type { PositionerProps } from '../../internal/floating'
import type { PrimitiveProps } from '../../internal/primitive'
import { contains, getActiveElement, isClient } from '../../utils'

export type ToastPriority = 'low' | 'high'
export type ToastTransitionStatus = 'starting' | 'ending' | undefined
export type ToastData = Record<string, unknown>

/** Renderable toast content: text, a VNode or a render function (Base UI `ReactNode`). */
export type ToastNode = string | number | VNode | (() => VNodeChild)

/** Read-only handle to the rendered `Toast.Root` element (Base UI `ref`). */
export interface ToastRef {
  readonly current: HTMLElement | null
}

export type ToastManagerPositionerProps = Omit<Partial<PositionerProps>, 'collisionBoundary'> & {
  collisionBoundary?: PositionerProps['collisionBoundary'] | 'clipping-ancestors'
  disableAnchorTracking?: boolean
  class?: unknown
  style?: unknown
  /** Element tag or component the `Toast.Positioner` renders (Base UI `render`). */
  as?: PrimitiveProps['as']
}

export type ToastPositionerOptions = ToastManagerPositionerProps

export interface ToastActionButtonProps extends Record<string, unknown> {
  /** Label rendered by `Toast.Action`; takes precedence over its slot content. */
  children?: ToastNode
}

export interface ToastObject<Data extends object = ToastData> {
  id: string
  /** The rendered `Toast.Root` element, set while the toast is mounted. */
  ref?: ToastRef
  title?: ToastNode
  description?: ToastNode
  /** Free-form type, exposed as `data-type` (e.g. `success`, `error`, `loading`). */
  type?: string
  /** Auto-dismiss delay in ms. `0` disables it. Defaults to the Provider `timeout`. */
  timeout?: number
  /** `high` is announced assertively, `low` politely. */
  priority?: ToastPriority
  transitionStatus?: ToastTransitionStatus
  /** Increments whenever the toast is updated or upserted. */
  updateKey?: number
  /** Whether the toast exceeds the Provider `limit`. */
  limited?: boolean
  /** Measured natural height of the toast root in px. */
  height?: number
  onClose?: () => void
  onRemove?: () => void
  actionProps?: ToastActionButtonProps
  positionerProps?: ToastManagerPositionerProps
  data?: Data
}

export type ToastManagerAddOptions<Data extends object = ToastData> = Omit<
  ToastObject<Data>,
  'id' | 'ref' | 'transitionStatus' | 'updateKey' | 'limited' | 'height'
> & { id?: string }

export type ToastManagerUpdateOptions<Data extends object = ToastData> = Partial<
  Omit<ToastManagerAddOptions<Data>, 'id'>
>

type SettledOptions<Data extends object> = string | ToastManagerUpdateOptions<Data>

export interface ToastManagerPromiseOptions<Value, Data extends object = ToastData> {
  loading: string | ToastManagerAddOptions<Data>
  success: SettledOptions<Data> | ((value: Value) => SettledOptions<Data>)
  error: SettledOptions<Data> | ((error: unknown) => SettledOptions<Data>)
}

export interface ToastManagerEvent {
  action: 'add' | 'close' | 'update' | 'promise'
  options: any // eslint-disable-line @typescript-eslint/no-explicit-any
}

type UpdateArg<Data extends object> =
  | ToastManagerUpdateOptions<Data>
  | ((previous: ToastObject<Data>) => ToastManagerUpdateOptions<Data>)

export interface ToastMethods<Data extends object = ToastData> {
  /** Adds a toast (or updates it in place when `id` already exists) and returns its id. */
  add: (options: ToastManagerAddOptions<Data>) => string
  /** Closes a toast, or every toast when `id` is omitted. */
  close: (id?: string) => void
  update: (id: string, options: UpdateArg<Data>) => void
  /** Shows a `loading` toast that turns into `success` or `error`. */
  promise: <Value>(
    promise: Promise<Value>,
    options: ToastManagerPromiseOptions<Value, Data>,
  ) => Promise<Value>
}

export interface ToastManager<Data extends object = ToastData> extends ToastMethods<Data> {
  /** Used by `Toast.Provider` to receive the manager's calls. */
  ' subscribe': (listener: (event: ToastManagerEvent) => void) => () => void
}

let nextId = 0
export const generateToastId = () => `base-ui-toast-${++nextId}`

function resolveOptions<Data extends object, Arg>(
  options: string | ToastManagerAddOptions<Data> | ((arg: Arg) => SettledOptions<Data>),
  arg?: Arg,
): ToastManagerAddOptions<Data> {
  const resolved = typeof options === 'function' ? options(arg as Arg) : options
  return typeof resolved === 'string' ? { description: resolved } : resolved
}

function isFocusVisible(el: Element | null) {
  try {
    return !!el?.matches(':focus-visible')
  } catch {
    return true
  }
}

function returnFocusTo(el: HTMLElement | null) {
  if (!el) return
  if (el === el.ownerDocument.body) (getActiveElement(el.ownerDocument) as HTMLElement)?.blur()
  else el.focus({ preventScroll: true })
}

interface Timer {
  delay: number
  remaining: number
  startedAt: number
  handle: ReturnType<typeof setTimeout> | undefined
}

/** Toast state, timers and focus bookkeeping owned by a `Toast.Provider`. */
export class ToastStore<Data extends object = ToastData> implements ToastMethods<Data> {
  readonly toasts = ref([]) as Ref<ToastObject<Data>[]>
  readonly hovering = ref(false)
  readonly focused = ref(false)
  readonly windowFocused = ref(true)
  /** Set by a touch press on a toast; cleared by a touch press outside the viewport. */
  readonly touchPaused = ref(false)
  readonly viewport = shallowRef<HTMLElement | null>(null)
  /** Element focused before F6 moved focus into the viewport. */
  readonly prevFocus = shallowRef<HTMLElement | null>(null)
  private timers = new Map<string, Timer>()
  private rendered = new Set<string>()
  private paused = false
  private pointerFocusOrigin: HTMLElement | null = null

  constructor(
    private getDefaultTimeout: () => number,
    private getLimit: () => number,
  ) {}

  get(id: string) {
    return this.toasts.value.find((toast) => toast.id === id)
  }

  add = (options: ToastManagerAddOptions<Data>): string => {
    const id = options.id || generateToastId()
    const existing = options.id ? this.get(id) : undefined
    if (existing) {
      if (existing.transitionStatus !== 'ending') {
        const { id: _id, ...rest } = options
        this.applyUpdate(id, rest, true)
        return id
      }
      this.remove(id, true)
    }
    const toast: ToastObject<Data> = { ...options, id, updateKey: 0, transitionStatus: 'starting' }
    this.toasts.value.unshift(toast)
    this.applyLimited()
    const duration = toast.timeout ?? this.getDefaultTimeout()
    if (toast.type !== 'loading' && duration > 0) this.scheduleTimer(id, duration)
    return id
  }

  update = (id: string, options: UpdateArg<Data>) => {
    const toast = this.get(id)
    if (!toast || toast.transitionStatus === 'ending') return
    this.applyUpdate(id, typeof options === 'function' ? options(toast) : options, false)
  }

  close = (id?: string) => {
    if (id === undefined) this.clearTimers()
    else if (this.get(id)) this.clearTimer(id)
    else return

    const closing: ToastObject<Data>[] = []
    for (const toast of this.toasts.value) {
      if (id !== undefined && toast.id !== id) continue
      if (toast.transitionStatus !== 'ending') closing.push(toast)
      toast.transitionStatus = 'ending'
      toast.height = 0
    }
    this.applyLimited()
    if (!this.toasts.value.some((toast) => toast.transitionStatus !== 'ending')) {
      this.hovering.value = false
      this.focused.value = false
    }
    for (const toast of closing) toast.onClose?.()
    this.handleFocusManagement(id)
    for (const toast of closing) if (!this.rendered.has(toast.id)) this.remove(toast.id)
  }

  promise = <Value>(
    promise: Promise<Value>,
    options: ToastManagerPromiseOptions<Value, Data>,
  ): Promise<Value> => {
    const id = this.add({ ...resolveOptions(options.loading), type: 'loading' })
    const settle = (type: 'success' | 'error', value: unknown) => {
      const settled = resolveOptions<Data, unknown>(
        options[type] as (arg: unknown) => SettledOptions<Data>,
        value,
      )
      this.update(id, { ...settled, type, timeout: settled.timeout })
    }
    return promise.then(
      (value) => {
        settle('success', value)
        return value
      },
      (error: unknown) => {
        settle('error', error)
        return Promise.reject(error)
      },
    )
  }

  /** Removes the toast from the list once its exit transition has finished. */
  remove(id: string, skipOnRemove = false) {
    const index = this.toasts.value.findIndex((toast) => toast.id === id)
    if (index === -1) return
    const [toast] = this.toasts.value.splice(index, 1)
    this.clearTimer(id)
    this.rendered.delete(id)
    if (this.toasts.value.length === 0) {
      this.hovering.value = false
      this.focused.value = false
    }
    if (!skipOnRemove) toast.onRemove?.()
  }

  /** Called by `Toast.Root` when it (re)initializes a toast. */
  mount(id: string, element: () => HTMLElement | null) {
    const toast = this.get(id)
    if (!toast) return
    this.rendered.add(id)
    toast.ref = markRaw({
      get current() {
        return element()
      },
    })
    if (toast.transitionStatus === 'starting') toast.transitionStatus = undefined
  }

  unmount(id: string) {
    this.rendered.delete(id)
  }

  setHeight(id: string, height: number) {
    const toast = this.get(id)
    if (toast && toast.transitionStatus !== 'ending' && toast.height !== height) {
      toast.height = height
    }
  }

  applyLimited() {
    const limit = this.getLimit()
    let active = 0
    for (const toast of this.toasts.value) {
      if (toast.transitionStatus === 'ending') continue
      const limited = active >= limit
      active++
      if (toast.limited !== limited) toast.limited = limited
    }
  }

  setPaused(paused: boolean) {
    if (paused === this.paused) return
    this.paused = paused
    for (const [id, timer] of this.timers) {
      if (paused) this.stopTimer(timer)
      else this.startTimer(id, timer)
    }
  }

  dispose() {
    for (const timer of this.timers.values()) this.stopTimer(timer)
  }

  restoreFocusToPrevElement() {
    returnFocusTo(this.prevFocus.value)
    const restored = !contains(this.viewport.value, getActiveElement())
    if (restored) this.prevFocus.value = null
    return restored
  }

  /** Remembers where focus was before a pointer press inside the viewport moves it. */
  recordPointerFocusOrigin() {
    const active = getActiveElement() as HTMLElement | null
    if (!contains(this.viewport.value, active)) this.pointerFocusOrigin = active
    else if (isFocusVisible(active)) this.pointerFocusOrigin = null
  }

  private applyUpdate(id: string, updates: ToastManagerUpdateOptions<Data>, resetTimer: boolean) {
    const toast = this.get(id)
    if (!toast || toast.transitionStatus === 'ending') return
    const previousType = toast.type
    const { id: _id, ...rest } = updates as ToastManagerAddOptions<Data>
    Object.assign(toast, rest)
    toast.updateKey = (toast.updateKey ?? 0) + 1

    const timeout = toast.timeout ?? this.getDefaultTimeout()
    const shouldHaveTimer = toast.type !== 'loading' && timeout > 0
    const hasTimer = this.timers.has(id)
    if (!shouldHaveTimer) {
      if (hasTimer) this.clearTimer(id)
      return
    }
    if (!hasTimer || 'timeout' in rest || previousType === 'loading' || resetTimer) {
      this.clearTimer(id)
      this.scheduleTimer(id, timeout)
    }
  }

  private handleFocusManagement(id: string | undefined) {
    const viewport = this.viewport.value
    const active = getActiveElement()
    if (!contains(viewport, active)) return

    if (!isFocusVisible(active)) {
      // A pointer press focused something in the closing toast: go back to where focus was before.
      const closingEl = id === undefined ? viewport : this.get(id)?.ref?.current
      if (contains(closingEl, active)) {
        const origin = this.pointerFocusOrigin
        this.pointerFocusOrigin = null
        if (origin) returnFocusTo(origin)
        else this.restoreFocusToPrevElement()
      }
      return
    }

    if (id === undefined) {
      this.restoreFocusToPrevElement()
      return
    }

    const toasts = this.toasts.value
    const current = toasts.findIndex((toast) => toast.id === id)
    const scan = (from: number, step: number) => {
      for (let i = from; i >= 0 && i < toasts.length; i += step) {
        const el = toasts[i].ref?.current
        if (toasts[i].transitionStatus !== 'ending' && el && !el.inert) return el
      }
      return null
    }
    const next = scan(current + 1, 1) ?? scan(current - 1, -1)
    if (next) next.focus()
    else this.restoreFocusToPrevElement()
  }

  private scheduleTimer(id: string, delay: number) {
    if (!isClient) return
    const timer: Timer = { delay, remaining: delay, startedAt: 0, handle: undefined }
    this.timers.set(id, timer)
    if (!this.paused) this.startTimer(id, timer)
  }

  private startTimer(id: string, timer: Timer) {
    if (!(timer.remaining > 0)) timer.remaining = timer.delay
    timer.startedAt = Date.now()
    timer.handle = setTimeout(() => {
      this.timers.delete(id)
      this.close(id)
    }, timer.remaining)
  }

  private stopTimer(timer: Timer) {
    if (timer.handle === undefined) return
    clearTimeout(timer.handle)
    timer.handle = undefined
    timer.remaining = Math.max(0, timer.remaining - (Date.now() - timer.startedAt))
  }

  private clearTimers() {
    for (const timer of this.timers.values()) this.stopTimer(timer)
    this.timers.clear()
  }

  private clearTimer(id: string) {
    const timer = this.timers.get(id)
    if (timer) this.stopTimer(timer)
    this.timers.delete(id)
  }
}

/** Creates a toast manager usable outside components (pass it to `Toast.Provider`). */
export function createToastManager<Data extends object = ToastData>(): ToastManager<Data> {
  const listeners = new Set<(event: ToastManagerEvent) => void>()
  const emit = (event: ToastManagerEvent) => listeners.forEach((listener) => listener(event))

  return {
    ' subscribe': (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    add: (options) => {
      const id = options.id || generateToastId()
      emit({ action: 'add', options: { ...options, id } })
      return id
    },
    close: (id) => emit({ action: 'close', options: { id } }),
    update: (id, updates) => emit({ action: 'update', options: { id, updates } }),
    promise: (promise, options) => {
      let handled = promise
      emit({
        action: 'promise',
        options: {
          ...options,
          promise,
          setPromise: (value: typeof promise) => (handled = value),
        },
      })
      return handled
    },
  }
}

/** Forwards a `createToastManager()` manager's calls to a Provider's store. */
export function connectToastManager<Data extends object>(
  manager: ToastManager<Data>,
  store: ToastStore<Data>,
): () => void {
  return manager[' subscribe'](({ action, options }) => {
    if (action === 'promise' && options.promise) {
      const handled = store.promise(options.promise, options)
      options.setPromise?.(handled)
    } else if (action === 'update' && options.id) store.update(options.id, options.updates)
    else if (action === 'close') store.close(options.id)
    else store.add(options)
  })
}
