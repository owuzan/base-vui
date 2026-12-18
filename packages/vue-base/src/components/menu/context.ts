import { type ComputedRef, type CSSProperties, type Ref, type ShallowRef } from 'vue'
import { createCollection, type Collection, type useRovingFocus } from '../../internal/composite'
import type { Align, PopupStore, PositionerAnchor, Side } from '../../internal/floating'
import type { TransitionStatus } from '../../internal/transition'
import type { ChangeDetails } from '../../utils'
import type { useHoverInteraction } from '../../internal/hover'
import type { LayerApi } from '../../internal/layer'
import type { MenubarContext } from '../menubar/context'
import { createContext, missingContextError } from '../../internal/context'

export type MenuOpenChangeReason =
  | 'trigger-hover'
  | 'trigger-focus'
  | 'trigger-press'
  | 'outside-press'
  | 'focus-out'
  | 'list-navigation'
  | 'escape-key'
  | 'item-press'
  | 'close-press'
  | 'sibling-open'
  | 'cancel-open'
  | 'imperative-action'
  | 'none'

export type MenuOpenChangeDetails = ChangeDetails<MenuOpenChangeReason, Event | undefined> & {
  /** Keeps the popup mounted after it closes until the Root's exposed `unmount()` is called. */
  preventUnmountOnClose: () => void
}

/** What a part asks `setOpen` for; the Root turns it into cancelable `MenuOpenChangeDetails`. */
export interface MenuOpenChangeRequest {
  reason: MenuOpenChangeReason
  event: Event | undefined
  trigger?: Element
}

/** `preventUnmountOnClose` is a no-op here, as in Base UI: only the Root's open change holds the popup. */
export type MenuChangeDetails = MenuOpenChangeDetails

export const noopPreventUnmountOnClose = { preventUnmountOnClose: () => {} }

export type MenuHighlightReason = 'keyboard' | 'pointer' | 'none'

export interface MenuHighlightDetails {
  reason: MenuHighlightReason
  event: Event | undefined
  label: string | undefined
}

export type MenuInstant = 'click' | 'dismiss' | 'group' | 'trigger-change'

/** Imperative actions exposed by `Menu.Root` / `ContextMenu.Root` (Base UI `actionsRef`). */
export interface MenuRootActions {
  close: () => void
  unmount: () => void
}

export type MenuOrientation = 'horizontal' | 'vertical'
export type MenuKind = 'menu' | 'submenu' | 'context-menu'
export type MenuHighlight = 'first' | 'last'

export interface MenuItemData {
  label: string | undefined
  hidden: boolean
}

export const {
  provideCollection: provideMenuCollection,
  useCollectionItem: useMenuCollectionItem,
} = createCollection<MenuItemData>('menu-items')

export interface MenuRootContext {
  kind: MenuKind
  parent: MenuRootContext | null
  menubar: MenubarContext | null
  children: Set<MenuRootContext>
  open: Readonly<Ref<boolean>>
  setOpen: (open: boolean, details: MenuOpenChangeRequest, highlight?: MenuHighlight) => void
  /** Closes this menu and every ancestor menu. */
  closeAll: (details: MenuOpenChangeRequest) => void
  openReason: Ref<MenuOpenChangeReason | null>
  closeDetails: Ref<MenuOpenChangeRequest | null>
  instant: Ref<MenuInstant | undefined>
  transitionStatus: Ref<TransitionStatus>
  pendingHighlight: Ref<MenuHighlight | null>
  highlight: (which: MenuHighlight) => void
  mounted: Ref<boolean>
  transitionAttrs: ComputedRef<Record<string, string | undefined>>
  modal: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  orientation: ComputedRef<MenuOrientation>
  highlightItemOnHover: ComputedRef<boolean>
  /** The active trigger: the one the popup is anchored to and labelled by. */
  triggerEl: Readonly<Ref<HTMLElement | null>>
  /** Registers a `Menu.Trigger`; a Root may have several (and detached ones via `handle`). */
  registerTrigger: (el: HTMLElement) => () => void
  triggers: ReadonlySet<HTMLElement>
  store: PopupStore
  /** Payload of the active trigger (detached triggers with `payload`). */
  payload: ComputedRef<unknown>
  unmount: () => void
  positionerEl: ShallowRef<HTMLElement | null>
  popupEl: ShallowRef<HTMLElement | null>
  anchor: ComputedRef<PositionerAnchor>
  triggerId: Ref<string | undefined>
  popupId: ComputedRef<string>
  highlightedIndex: Ref<number>
  collection: ShallowRef<Collection<MenuItemData> | null>
  roving: ReturnType<typeof useRovingFocus>
  layer: LayerApi
  hover: ReturnType<typeof useHoverInteraction>
  /** Whether releasing a press that started on the trigger activates the item under the pointer. */
  allowMouseUpTrigger: boolean
  /** Called when the pointer moves over an item of this menu: closes other open submenus. */
  onItemHover: (item: HTMLElement) => void
  /** Records why the next highlight change happens, for the `itemHighlighted` event. */
  setHighlightCause: (reason: MenuHighlightReason, event: Event | undefined) => void
  filter: MenuFilterContext | null
  /** The filter `Menu.Input`, when rendered. Items are then highlighted without moving focus. */
  inputEl: ShallowRef<HTMLElement | null>
  listId: ComputedRef<string>
  /** Whether any item of this menu is visible (not filtered out). */
  hasVisibleItems: ComputedRef<boolean>
}

export type MenuFilterChangeReason = 'input-change' | 'input-clear' | 'clear-press' | 'popup-close'

export type MenuFilterChangeDetails = ChangeDetails<MenuFilterChangeReason, Event | undefined>

export interface MenuFilterContext {
  query: Readonly<Ref<string>>
  setQuery: (value: string, reason: MenuFilterChangeReason, event: Event | undefined) => boolean
  /** Whether items are filtered by the provider (false with `filter: null` or an empty query). */
  active: ComputedRef<boolean>
  matches: (text: string) => boolean
  autoHighlight: ComputedRef<boolean | 'always'>
}

export interface MenuPositionerContext {
  side: Ref<Side>
  align: Ref<Align>
  anchorHidden: Ref<boolean>
  arrowUncentered: Ref<boolean>
  arrowStyles: ComputedRef<CSSProperties>
  arrowEl: ShallowRef<HTMLElement | null>
}

export interface MenuGroupContext {
  labelId: Ref<string | undefined>
  /** Match state of the items in the group, used to hide groups without matches while filtering. */
  items: Set<ComputedRef<boolean>>
}

export interface MenuRadioGroupContext {
  value: Ref<unknown>
  setValue: (value: unknown, event: Event) => void
  disabled: ComputedRef<boolean>
}

export interface MenuItemIndicatorContext {
  checked: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  highlighted: ComputedRef<boolean>
}

const RootContext = createContext<MenuRootContext>('Menu')
const PositionerContext = createContext<MenuPositionerContext>('Menu', 'Positioner')
const GroupContext = createContext<MenuGroupContext>('Menu', 'Group')
const RadioGroupContext = createContext<MenuRadioGroupContext>('Menu', 'RadioGroup')
const IndicatorContext = createContext<MenuItemIndicatorContext>('Menu', 'Item')
const FilterContext = createContext<MenuFilterContext | null>('Menu', 'FilterProvider')

export const MenuRootContextKey = RootContext.key
export const provideMenuFilterContext = FilterContext.provide
export const useOptionalMenuFilterContext = FilterContext.useOptional

export const provideMenuRootContext = RootContext.provide
export const useOptionalMenuRootContext = RootContext.useOptional
export const useMenuRootContext = RootContext.use
export const provideMenuPositionerContext = PositionerContext.provide
export const useOptionalMenuPositionerContext = PositionerContext.useOptional
export const useMenuPositionerContext = PositionerContext.use
export const provideMenuGroupContext = GroupContext.provide
export const useOptionalMenuGroupContext = GroupContext.useOptional
export const provideMenuRadioGroupContext = RadioGroupContext.provide
export const useMenuRadioGroupContext = RadioGroupContext.use

export const provideMenuItemIndicatorContext = IndicatorContext.provide

export function useMenuItemIndicatorContext(part: string, item: string): MenuItemIndicatorContext {
  const context = IndicatorContext.useOptional()
  if (!context) throw missingContextError('Menu', part, item)
  return context
}
