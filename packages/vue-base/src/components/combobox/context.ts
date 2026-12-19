import { computed, type ComputedRef, type Ref, type ShallowRef } from 'vue'
import { createCollection, type Collection } from '../../internal/composite'
import type { Side, FloatingPositionerContext } from '../../internal/floating'
import type { LayerApi } from '../../internal/layer'
import type { FieldControlApi } from '../field'
import { createContext } from '../../internal/context'
import type { ChangeDetails } from '../../utils'
import type { TransitionStatus } from '../../internal/transition'

/** Items are user data of any shape, exposed untyped so templates can read their fields. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ComboboxItemValue = any

export type ComboboxChangeReason =
  | 'trigger-press'
  | 'input-press'
  | 'outside-press'
  | 'item-press'
  | 'close-press'
  | 'escape-key'
  | 'list-navigation'
  | 'focus-out'
  | 'input-change'
  | 'input-clear'
  | 'clear-press'
  | 'chip-remove-press'
  | 'cancel-open'
  | 'imperative-action'
  | 'none'

export type ComboboxChangeEventDetails = ChangeDetails<ComboboxChangeReason, Event | undefined> & {
  /** With `input-clear` in multiple mode: whether an item press caused the clear. */
  isItemPress?: boolean
}

export type ComboboxOpenChangeEventDetails = ComboboxChangeEventDetails & {
  /** Keeps the popup mounted after closing until the Root's exposed `unmount()` is called. */
  preventUnmountOnClose?: () => void
}

export type AutocompleteChangeEventDetails = ChangeDetails<ComboboxChangeReason, Event | undefined>

export type AutocompleteOpenChangeEventDetails = AutocompleteChangeEventDetails & {
  /** Keeps the popup mounted after closing until the Root's exposed `unmount()` is called. */
  preventUnmountOnClose?: () => void
}

export type ComboboxHighlightReason = 'keyboard' | 'pointer' | 'none'

export interface ComboboxHighlightEventDetails {
  reason: ComboboxHighlightReason
  event: Event | undefined
  index: number
}

export type AutocompleteMode = 'list' | 'both' | 'inline' | 'none'

export interface ComboboxItemData {
  value: unknown
  disabled: boolean
  /** Index among the filtered items, set when the list is virtualized. */
  index?: number
}

export const itemCollection = createCollection<ComboboxItemData>('base-vui:combobox-items')
export const chipCollection = createCollection<undefined>('base-vui:combobox-chips')

export interface ComboboxRootContext {
  variant: 'combobox' | 'autocomplete'
  open: ComputedRef<boolean>
  setOpen: (open: boolean, reason: ComboboxChangeReason, event?: Event) => void
  mounted: Ref<boolean>
  transitionAttrs: ComputedRef<Record<string, string | undefined>>
  transitionStatus: Ref<TransitionStatus>
  inline: ComputedRef<boolean>
  instant: Ref<'click' | 'dismiss' | undefined>
  virtualized: ComputedRef<boolean>
  grid: ComputedRef<boolean>
  modal: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  readOnly: ComputedRef<boolean>
  required: ComputedRef<boolean>
  multiple: ComputedRef<boolean>
  mode: ComputedRef<AutocompleteMode>
  inputValue: ComputedRef<string>
  onInput: (event: Event) => void
  selectedValues: ComputedRef<unknown[]>
  /** `value` for a single combobox, the array for `multiple`, the input text for autocomplete. */
  value: ComputedRef<unknown>
  hasValue: ComputedRef<boolean>
  isSelected: (value: unknown) => boolean
  selectItem: (value: unknown, event: Event) => void
  removeValue: (value: unknown, reason: ComboboxChangeReason, event?: Event) => void
  clear: (event: Event) => void
  itemToStringLabel: (value: unknown) => string
  itemToStringValue: (value: unknown) => string
  hasItems: ComputedRef<boolean>
  filteredItems: ComputedRef<unknown[]>
  /** Selection values of the filtered items, flattened across groups. */
  flatFilteredValues: ComputedRef<unknown[]>
  isEqual: (a: unknown, b: unknown) => boolean
  /** Label of an item whose value is `null`, shown by `Value` when nothing is selected. */
  nullItemLabel: ComputedRef<string | undefined>
  itemMatches: (value: unknown) => boolean
  listEmpty: ComputedRef<boolean>
  highlightedIndex: Ref<number>
  highlightedElement: ComputedRef<HTMLElement | undefined>
  setHighlighted: (index: number, reason: ComboboxHighlightReason, event?: Event) => void
  highlightItemOnHover: ComputedRef<boolean>
  openOnInputClick: ComputedRef<boolean>
  keepHighlight: ComputedRef<boolean>
  collection: Collection<ComboboxItemData>
  chips: Collection<undefined>
  onInputKeydown: (event: KeyboardEvent) => void
  onInputBlur: (event: FocusEvent) => void
  focusInput: () => void
  inputEl: ShallowRef<HTMLInputElement | null>
  inputInsidePopup: Ref<boolean>
  externalInputs: Ref<number>
  hasExternalInput: ComputedRef<boolean>
  triggerEl: ShallowRef<HTMLElement | null>
  inputGroupEl: ShallowRef<HTMLElement | null>
  chipsEl: ShallowRef<HTMLElement | null>
  clearEl: ShallowRef<HTMLElement | null>
  popupEl: ShallowRef<HTMLElement | null>
  positionerEl: ShallowRef<HTMLElement | null>
  listEl: ShallowRef<HTMLElement | null>
  anchorEl: ComputedRef<HTMLElement | null>
  listId: Ref<string>
  labelId: Ref<string | undefined>
  popupSide: Ref<Side | null>
  layer: LayerApi
  field: FieldControlApi
  name: ComputedRef<string | undefined>
  form: ComputedRef<string | undefined>
  popupId: ComputedRef<string>
  /** Values of every item (all `items`, or the rendered items without `items`). */
  registeredValues: () => unknown[]
  commitValue: (value: unknown, reason: ComboboxChangeReason, event?: Event) => void
}

const RootContext = createContext<ComboboxRootContext>('Combobox')
export const provideComboboxRootContext = RootContext.provide
export const useComboboxRootContext = RootContext.use

/** The items left after filtering, as rendered by `List` (Base UI `useFilteredItems`). */
export function useFilteredItems<T = ComboboxItemValue>(): ComputedRef<T[]> {
  const ctx = useComboboxRootContext('useFilteredItems')
  return computed(() => ctx.filteredItems.value as T[])
}

export type ComboboxPositionerContext = FloatingPositionerContext

const PositionerContext = createContext<ComboboxPositionerContext>('Combobox', 'Positioner')
export const provideComboboxPositionerContext = PositionerContext.provide
export const useComboboxPositionerContext = PositionerContext.use
export const useOptionalComboboxPositionerContext = PositionerContext.useOptional

const PopupContext = createContext<true>('Combobox', 'Popup')

export function provideInsidePopup() {
  PopupContext.provide(true)
}

export function useInsidePopup() {
  return !!PopupContext.useOptional()
}

export interface ComboboxGroupContext {
  labelId: Ref<string | undefined>
  items: ComputedRef<unknown[] | undefined>
}

const GroupContext = createContext<ComboboxGroupContext>('Combobox', 'Group')
export const provideComboboxGroupContext = GroupContext.provide
export const useComboboxGroupContext = GroupContext.useOptional

export interface ComboboxItemContext {
  selected: ComputedRef<boolean>
}

const ItemContext = createContext<ComboboxItemContext>('Combobox', 'Item')
export const provideComboboxItemContext = ItemContext.provide
export const useComboboxItemContext = ItemContext.use

export interface ComboboxChipContext {
  index: ComputedRef<number>
  disabled: ComputedRef<boolean>
}

const ChipContext = createContext<ComboboxChipContext>('Combobox', 'Chip')
export const provideComboboxChipContext = ChipContext.provide
export const useComboboxChipContext = ChipContext.use
