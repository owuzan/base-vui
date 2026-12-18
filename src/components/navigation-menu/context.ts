import { type ComputedRef, type Ref, type ShallowRef } from 'vue'
import { createCollection } from '../../internal/composite'
import type { LayerApi } from '../../internal/layer'
import { createContext } from '../../internal/context'
import type { FloatingPositionerContext } from '../../internal/floating'
import type { TransitionStatus } from '../../internal/transition'
import type { ChangeDetails } from '../../utils'

export type NavigationMenuOrientation = 'horizontal' | 'vertical'
export type NavigationMenuActivationDirection = 'left' | 'right' | 'up' | 'down' | null

export type NavigationMenuChangeReason =
  | 'trigger-press'
  | 'trigger-hover'
  | 'outside-press'
  | 'list-navigation'
  | 'focus-out'
  | 'escape-key'
  | 'link-press'
  | 'imperative-action'
  | 'none'

export type NavigationMenuChangeEventDetails = ChangeDetails<NavigationMenuChangeReason> & {
  /** Keeps the popup mounted after it closes until the `unmount()` action is called. */
  preventUnmountOnClose: () => void
}

/** Internal request to change the value; turned into `NavigationMenuChangeEventDetails`. */
export interface NavigationMenuChangeRequest {
  reason: NavigationMenuChangeReason
  event?: Event
  trigger?: HTMLElement
}

export interface NavigationMenuRootActions {
  /** Ends a closing phase kept alive with `preventUnmountOnClose()`. */
  unmount: () => void
  close: () => void
}

export interface NavigationMenuRootContext {
  /** The open item's value, `null` when closed. */
  value: ComputedRef<unknown>
  /** The value whose content is shown: stays set while the popup runs its exit transition. */
  activeValue: ComputedRef<unknown>
  open: ComputedRef<boolean>
  /** Whether the popup is in the DOM (open or running its exit transition). */
  mounted: Readonly<Ref<boolean>>
  transitionStatus: ComputedRef<TransitionStatus>
  transitionAttrs: ComputedRef<Record<string, string | undefined>>
  /** Whether the positioner should skip position transitions (fresh open or closed). */
  instant: Ref<boolean>
  openReason: Ref<NavigationMenuChangeReason | null>
  activationDirection: Ref<NavigationMenuActivationDirection>
  orientation: ComputedRef<NavigationMenuOrientation>
  nested: boolean
  layer: LayerApi
  rootEl: ShallowRef<HTMLElement | null>
  positionerEl: ShallowRef<HTMLElement | null>
  popupEl: ShallowRef<HTMLElement | null>
  viewportEl: ShallowRef<HTMLElement | null>
  arrowEl: ShallowRef<HTMLElement | null>
  activeTrigger: ComputedRef<HTMLElement | null>
  activeContent: ComputedRef<HTMLElement | null>
  popupSize: { width: number; height: number }
  registerTrigger: (value: unknown, el: HTMLElement) => () => void
  registerContent: (value: unknown, el: HTMLElement) => () => void
  setValue: (value: unknown, request: NavigationMenuChangeRequest) => void
  /** Closes this menu and every ancestor navigation menu. */
  closeTree: (request: NavigationMenuChangeRequest) => void
  onTriggerEnter: (value: unknown, trigger: HTMLElement, event: PointerEvent) => void
  onTriggerLeave: (event: PointerEvent) => void
  onTriggerClick: (value: unknown, trigger: HTMLElement, event: MouseEvent) => void
  onFocusOut: (event: FocusEvent) => void
  /** Moves focus to the first tabbable element of the open content once it is rendered. */
  requestContentFocus: () => void
}

const RootContext = createContext<NavigationMenuRootContext>('NavigationMenu')
export const provideNavigationMenuRootContext = RootContext.provide
export const useParentNavigationMenu = RootContext.useOptional
export const useNavigationMenuRootContext = RootContext.use

export interface NavigationMenuItemContext {
  value: ComputedRef<unknown>
  open: ComputedRef<boolean>
  contentId: ComputedRef<string>
}

const ItemContext = createContext<NavigationMenuItemContext>('NavigationMenu', 'Item')
export const provideNavigationMenuItemContext = ItemContext.provide
export const useNavigationMenuItemContext = ItemContext.use

export const listCollection = createCollection('navigation-menu-list')

export interface NavigationMenuListContext {
  onItemFocus: (element: HTMLElement) => void
}

const ListContext = createContext<NavigationMenuListContext | null>('NavigationMenu', 'List')
export const provideNavigationMenuListContext = ListContext.provide
export const useNavigationMenuListContext = ListContext.useOptional

export type NavigationMenuRootValue<TValue = unknown> = TValue | null

export type NavigationMenuPositionerContext = FloatingPositionerContext

const PositionerContext = createContext<NavigationMenuPositionerContext>(
  'NavigationMenu',
  'Positioner',
)
export const provideNavigationMenuPositionerContext = PositionerContext.provide
export const useNavigationMenuPositionerContext = PositionerContext.useOptional
