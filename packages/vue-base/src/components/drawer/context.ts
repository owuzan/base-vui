import type { ComputedRef, Ref, ShallowRef } from 'vue'
import { createContext } from '../../internal/context'
import type { ChangeDetails } from '../../utils'
import type {
  DialogOpenChangeDetails,
  DialogOpenChangeReason,
  DialogRootContext,
} from '../dialog/context'

export type DrawerSwipeDirection = 'up' | 'down' | 'left' | 'right'

/** Fraction of the viewport height (0-1), pixels (> 1) or a `px` / `rem` string. */
export type DrawerSnapPoint = number | string

/** `'close-watcher'`: the Android back gesture (`CloseWatcher`) closed the topmost drawer. */
export type DrawerOpenChangeReason = DialogOpenChangeReason | 'close-watcher' | 'swipe'

export interface DrawerOpenChangeDetails extends Omit<DialogOpenChangeDetails, 'reason'> {
  reason: DrawerOpenChangeReason
}

export type DrawerSnapPointChangeReason = DrawerOpenChangeReason

export type DrawerSnapPointChangeDetails = ChangeDetails<
  DrawerSnapPointChangeReason,
  Event | undefined
>

export interface DrawerRootContext {
  dialog: DialogRootContext
  parent: DrawerRootContext | null
  swipeDirection: ComputedRef<DrawerSwipeDirection>
  swiping: Ref<boolean>
  /** Signed movement along the dismiss axis, positive towards dismissal. */
  movement: Ref<{ x: number; y: number }>
  progress: ComputedRef<number>
  strength: Ref<number>
  swipeDismissed: Ref<boolean>
  popupSize: Ref<{ width: number; height: number }>
  snapPoints: ComputedRef<DrawerSnapPoint[]>
  /** The active snap point; an uncontrolled one that left `snapPoints` falls back to the default. */
  activeSnapPoint: Ref<DrawerSnapPoint | null>
  /** Distance the popup is translated away from fully expanded by the active snap point. */
  snapOffset: ComputedRef<number>
  expanded: ComputedRef<boolean>
  snapToSequentialPoints: ComputedRef<boolean>
  setSnapPoint: (
    point: DrawerSnapPoint | null,
    reason: DrawerSnapPointChangeReason,
    event?: Event,
  ) => void
  /** Returns whether the close was applied (not canceled). */
  close: (reason: DrawerOpenChangeReason, event?: Event, uncancelable?: boolean) => boolean
  /** Open progress (0-1) of an active `Drawer.SwipeArea` drag; `null` when none is driving. */
  swipeAreaProgress: Ref<number | null>
  children: ShallowRef<Set<DrawerRootContext>>
  /** Whether a nested drawer is mounted, including while it animates closed. */
  hasNestedDrawer: ComputedRef<boolean>
  nestedOpenCount: ComputedRef<number>
  nestedSwiping: ComputedRef<boolean>
  frontmostHeight: ComputedRef<number>
}

export interface DrawerVisualState {
  swipeProgress: number
  frontmostHeight: number
}

export interface DrawerProviderContext {
  openCount: Ref<number>
  active: ComputedRef<boolean>
  /** Swipe progress and frontmost drawer height mirrored onto `Drawer.Indent`. */
  visualState: Readonly<Ref<DrawerVisualState>>
  setVisualState: (state: Partial<DrawerVisualState>) => void
}

export interface VirtualKeyboardContext {
  inset: Ref<number>
}

const RootContext = createContext<DrawerRootContext>('Drawer')
export const provideDrawerRootContext = RootContext.provide
export const useDrawerRootContext = RootContext.use
export const useOptionalDrawerRootContext = RootContext.useOptional

const ProviderContext = createContext<DrawerProviderContext>('Drawer', 'Provider')
export const provideDrawerProviderContext = ProviderContext.provide
export const useDrawerProviderContext = ProviderContext.use
export const useOptionalDrawerProviderContext = ProviderContext.useOptional

const KeyboardContext = createContext<VirtualKeyboardContext>('Drawer', 'VirtualKeyboardProvider')
export const provideVirtualKeyboardContext = KeyboardContext.provide
export const useOptionalVirtualKeyboardContext = KeyboardContext.useOptional

export function resolveSnapPoint(point: DrawerSnapPoint, viewport: number): number {
  if (typeof point === 'number') return point <= 1 ? point * viewport : point
  const value = Number.parseFloat(point)
  if (point.trim().endsWith('rem')) {
    return value * (Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16)
  }
  return value
}

/** `Drawer.Provider` takes no props; its content is the default slot. */
export type DrawerProviderProps = Record<string, never>

/** `Drawer.VirtualKeyboardProvider` takes no props; its content is the default slot. */
export type DrawerVirtualKeyboardProviderProps = Record<string, never>

/** Slot props of `Drawer.Provider`. */
export interface DrawerProviderState {
  /** Whether any drawer inside the provider is open. */
  active: boolean
}

/** Slot props of `Drawer.VirtualKeyboardProvider`. */
export interface DrawerVirtualKeyboardProviderState {
  /** Software keyboard inset in pixels. */
  inset: number
}
