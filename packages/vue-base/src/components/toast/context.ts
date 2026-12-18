import { computed, type ComputedRef, type Ref } from 'vue'
import { createContext } from '../../internal/context'
import type { FloatingPositionerContext } from '../../internal/floating'
import type {
  ToastData,
  ToastManagerAddOptions,
  ToastMethods,
  ToastObject,
  ToastStore,
} from './store'

export type ToastSwipeDirection = 'up' | 'down' | 'left' | 'right'

export interface ToastLayout {
  /** Position in the list, including toasts that are animating out. */
  domIndex: number
  /** Position among the toasts that are not animating out (`-1` while ending). */
  visibleIndex: number
  offsetY: number
}

export interface ToastProviderContext {
  store: ToastStore
  expanded: ComputedRef<boolean>
  layout: ComputedRef<Map<string, ToastLayout>>
}

const ProviderContext = createContext<ToastProviderContext>('Toast', 'Provider')
export const provideToastProviderContext = ProviderContext.provide
export const useToastProviderContext = ProviderContext.use

export interface ToastRootContext {
  toast: () => ToastObject
  visibleIndex: ComputedRef<number>
  expanded: ComputedRef<boolean>
  titleId: Ref<string | undefined>
  descriptionId: Ref<string | undefined>
  close: () => void
  recalculateHeight: () => void
}

const RootContext = createContext<ToastRootContext>('Toast')
export const provideToastRootContext = RootContext.provide
export const useToastRootContext = RootContext.use

export type ToastPositionerContext = FloatingPositionerContext

const PositionerContext = createContext<ToastPositionerContext>('Toast', 'Positioner')
export const provideToastPositionerContext = PositionerContext.provide
export const useToastPositionerContext = PositionerContext.use

export interface UseToastManagerReturnValue<
  Data extends object = ToastData,
> extends ToastMethods<Data> {
  /** The toasts of the nearest Provider, newest first. */
  toasts: ComputedRef<ToastObject<Data>[]>
}

export type UseToastManagerReturn<Data extends object = ToastData> =
  UseToastManagerReturnValue<Data>

/** Access the toasts and the add/close/update/promise methods of the nearest `Toast.Provider`. */
export function useToastManager<
  Data extends object = ToastData,
>(): UseToastManagerReturnValue<Data> {
  const { store } = useToastProviderContext('useToastManager')
  const typed = store as unknown as ToastStore<Data>
  return {
    toasts: computed(() => typed.toasts.value),
    add: (options: ToastManagerAddOptions<Data>) => typed.add(options),
    close: typed.close,
    update: typed.update,
    promise: typed.promise,
  }
}
