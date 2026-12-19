import { type ComputedRef, type InjectionKey, type Ref, type ShallowRef } from 'vue'
import { createCollection, type Collection, type useRovingFocus } from '../../internal/composite'
import type { Align, Side, FloatingPositionerContext } from '../../internal/floating'
import type { LayerApi } from '../../internal/layer'
import type { TransitionStatus } from '../../internal/transition'
import type { FieldControlApi } from '../field'
import { createContext } from '../../internal/context'
import type { ChangeDetails } from '../../utils'

export type SelectOpenChangeReason =
  | 'trigger-press'
  | 'outside-press'
  | 'escape-key'
  | 'window-resize'
  | 'item-press'
  | 'focus-out'
  | 'list-navigation'
  | 'cancel-open'
  | 'imperative-action'
  | 'none'

export type SelectValueChangeReason = 'item-press' | 'none'
export type SelectRootChangeEventReason = SelectOpenChangeReason

export type SelectChangeEventDetails<Reason extends string> = ChangeDetails<
  Reason,
  Event | undefined
>

export type SelectOpenChangeDetails = SelectChangeEventDetails<SelectOpenChangeReason> & {
  /** Keeps the popup mounted after it closes until the `unmount` action is called. */
  preventUnmountOnClose: () => void
}
export type SelectValueChangeDetails = SelectChangeEventDetails<SelectValueChangeReason>
export type SelectRootChangeEventDetails = SelectChangeEventDetails<SelectRootChangeEventReason>
export type SelectRootOpenChangeEventDetails = SelectOpenChangeDetails

export type SelectHighlightEventReason = 'keyboard' | 'pointer' | 'none'
export interface SelectHighlightEventDetails {
  reason: SelectHighlightEventReason
  event: Event | undefined
  /** Position of the item among the items that currently match the filter, or -1. */
  index: number
}
export type SelectRootHighlightEventReason = SelectHighlightEventReason
export type SelectRootHighlightEventDetails = SelectHighlightEventDetails

/** Imperative actions exposed by `Select.Root` (template ref or the `actionsRef` prop). */
export interface SelectRootActions {
  /** Ends the closing phase after `preventUnmountOnClose()` was called in `openChange`. */
  unmount: () => void
  close: () => void
}

export interface SelectItemEntry {
  value: unknown
  label: string
}

export interface SelectItemGroup {
  value?: unknown
  label?: string
  items: ReadonlyArray<SelectItemEntry>
}

export type SelectItems =
  Record<string, string> | ReadonlyArray<SelectItemEntry> | ReadonlyArray<SelectItemGroup>

export interface SelectItemData {
  value: unknown
  getLabel: () => string
  disabled: boolean
  textElement: HTMLElement | null
  /** Filtered out by `Select.FilterProvider`. */
  hidden: boolean
}

export const {
  provideCollection: provideSelectCollection,
  useCollectionItem: useSelectCollectionItem,
} = createCollection<SelectItemData>('select-items')

export type SelectOpenMethod = 'mouse' | 'touch' | 'pen' | 'keyboard'

export type SelectFilterChangeEventReason =
  'input-change' | 'input-clear' | 'clear-press' | 'popup-close'
export type SelectFilterChangeEventDetails =
  SelectChangeEventDetails<SelectFilterChangeEventReason> & {
    /** Set when `reason` is `input-clear` because an item press in a multiple select cleared it. */
    isItemPress?: boolean
  }
export type SelectFilterProviderChangeEventReason = SelectFilterChangeEventReason
export type SelectFilterProviderChangeEventDetails = SelectFilterChangeEventDetails

export type SelectFilterFunction = (text: string, query: string) => boolean

/** What `Select.FilterProvider` hands to the `Select.Root` it wraps. */
export interface SelectFilterProviderContext {
  query: Readonly<Ref<string>>
  setQuery: (value: string, details: SelectFilterChangeEventDetails) => void
  /** `undefined` uses the default matcher, `null` turns filtering off. */
  filter: () => SelectFilterFunction | null | undefined
  autoHighlight: () => boolean | 'always'
}

export const SelectFilterProviderKey: InjectionKey<SelectFilterProviderContext | null> = Symbol(
  'base-vui:Select.FilterProvider',
)

/** Filtering state of a `Select.Root` inside `Select.FilterProvider`. */
export interface SelectFilterContext {
  /** Query used for matching (kept while the popup animates out). */
  query: ComputedRef<string>
  /** Query shown in the input. */
  inputValue: Readonly<Ref<string>>
  setQuery: (
    value: string,
    reason: SelectFilterChangeEventReason,
    event?: Event,
    extra?: { isItemPress?: boolean },
  ) => boolean
  matches: (text: string) => boolean
  /** Whether a query currently filters items. */
  active: ComputedRef<boolean>
  autoHighlight: ComputedRef<boolean | 'always'>
  inputEl: ShallowRef<HTMLInputElement | null>
  inputFocusVisible: Ref<boolean>
  keyboardModality: Ref<boolean>
  /** Number of items that match the query. */
  visibleCount: ComputedRef<number>
  /** Routes a key pressed in the input (or handed back from the list or trigger). */
  onKeydown: (event: KeyboardEvent) => void
}

export interface SelectRootContext {
  open: Readonly<Ref<boolean>>
  mounted: Ref<boolean>
  transitionAttrs: ComputedRef<Record<string, string | undefined>>
  transitionStatus: Ref<TransitionStatus>
  /** Always `undefined` for Select, as in Base UI; kept for `data-instant` parity. */
  instant: Ref<'click' | 'dismiss' | undefined>
  setOpen: (open: boolean, reason: SelectOpenChangeReason, event?: Event) => void
  closeReason: Ref<SelectOpenChangeReason | null>
  openMethod: Ref<SelectOpenMethod | null>
  /** Which item a keyboard open highlights when nothing is selected. */
  openHighlight: Ref<'first' | 'last'>
  value: Readonly<Ref<unknown>>
  hasValue: ComputedRef<boolean>
  multiple: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  readOnly: ComputedRef<boolean>
  required: ComputedRef<boolean>
  modal: ComputedRef<boolean>
  highlightItemOnHover: ComputedRef<boolean>
  isSelected: (itemValue: unknown) => boolean
  selectItem: (itemValue: unknown, event?: Event) => void
  getLabel: (value: unknown) => string
  field: FieldControlApi
  /** Id of the rendered `Select.Label`. */
  labelId: Ref<string | undefined>
  layer: LayerApi
  listId: ComputedRef<string>
  popupId: ComputedRef<string>
  /** Side the positioner placed the popup on, for `data-popup-side` on the trigger. */
  popupSide: Ref<Side | null>
  triggerEl: ShallowRef<HTMLElement | null>
  valueEl: ShallowRef<HTMLElement | null>
  positionerEl: ShallowRef<HTMLElement | null>
  popupEl: ShallowRef<HTMLElement | null>
  listEl: ShallowRef<HTMLElement | null>
  /** The element that scrolls the items: the List if rendered, otherwise the Popup. */
  scrollerEl: ComputedRef<HTMLElement | null>
  collection: Collection<SelectItemData>
  highlightedIndex: Ref<number>
  /** Sets the highlight and records why, for `itemHighlighted`. */
  highlight: (
    index: number,
    reason: SelectHighlightEventReason,
    event?: Event,
    options?: { focus?: boolean },
  ) => void
  /** Records the event behind the next highlight change (keyboard navigation in the popup). */
  setHighlightEvent: (event: Event | undefined) => void
  /** Index of the first or last item that matches the filter and isn't disabled, or -1. */
  firstEnabledIndex: (from: 'first' | 'last') => number
  roving: ReturnType<typeof useRovingFocus>
  /** Index of the first selected item in the rendered list, or -1. */
  selectedIndex: ComputedRef<number>
  /** Whether the popup is positioned over the trigger (`alignItemWithTrigger`). */
  alignedMode: Ref<boolean>
  /** Max height of the scrolling element while aligned: the popup's room minus its own chrome. */
  alignedScrollerHeight: Ref<string>
  /** Set by the Positioner: lays the popup out before initial focus is placed. */
  positionPopup: ShallowRef<(() => Promise<void>) | null>
  scroll: Ref<{ top: number; max: number }>
  updateScroll: () => void
  /** Pointer press that opened the popup from the trigger (drag-to-select). */
  triggerPress: { active: boolean; time: number }
  /** Time of the last printable key typed in the open list (Space continues typeahead). */
  typeahead: { lastKeyTime: number }
  /** Typeahead on the closed trigger. Returns true when the key was consumed. */
  triggerTypeahead: (event: KeyboardEvent) => boolean
  /** Set inside `Select.FilterProvider`. */
  filter: SelectFilterContext | null
}

const RootContext = createContext<SelectRootContext>('Select')
export const provideSelectRootContext = RootContext.provide
export const useSelectRootContext = RootContext.use

export interface SelectPositionerContext extends Omit<
  FloatingPositionerContext,
  'side' | 'align' | 'anchorHidden'
> {
  side: ComputedRef<Side | 'none'>
  align: ComputedRef<Align>
  anchorHidden: ComputedRef<boolean>
}

const PositionerContext = createContext<SelectPositionerContext>('Select', 'Positioner')
export const provideSelectPositionerContext = PositionerContext.provide
export const useSelectPositionerContext = PositionerContext.use
export const useOptionalSelectPositionerContext = PositionerContext.useOptional

export interface SelectItemContext {
  selected: ComputedRef<boolean>
  highlighted: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  textEl: ShallowRef<HTMLElement | null>
}

const ItemContext = createContext<SelectItemContext>('Select', 'Item')
export const provideSelectItemContext = ItemContext.provide
export const useSelectItemContext = ItemContext.use

export interface SelectGroupContext {
  labelId: Ref<string | undefined>
  /** Items register whether the filter hides them, so a group of hidden items hides too. */
  registerItem: (hidden: () => boolean) => () => void
}

const GroupContext = createContext<SelectGroupContext>('Select', 'Group')
export const provideSelectGroupContext = GroupContext.provide
export const useOptionalSelectGroupContext = GroupContext.useOptional

export function defaultItemToStringValue(value: unknown): string {
  if (value == null) return ''
  if (typeof value === 'string') return value
  if (typeof value === 'object') {
    if ('value' in value) return defaultItemToStringValue((value as { value: unknown }).value)
    return JSON.stringify(value)
  }
  return String(value)
}
