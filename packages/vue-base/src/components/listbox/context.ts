import type { ComputedRef, Ref, ShallowRef } from 'vue'
import { createCollection } from '../../internal/composite'
import { createContext } from '../../internal/context'
import type { ChangeDetails } from '../../utils'
import type { ListboxMultiple } from './keyCommand'
import type { PressModifiers } from './selection'

export type ListboxRootChangeEventReason = 'item-press' | 'list-navigation'
export type ListboxRootChangeEventDetails = ChangeDetails<
  ListboxRootChangeEventReason,
  MouseEvent | KeyboardEvent | PointerEvent
>

export type ListboxRootHighlightEventReason = 'keyboard' | 'none'
export interface ListboxRootHighlightEventDetails {
  reason: ListboxRootHighlightEventReason
  event: Event | undefined
  /** Index of the highlighted item, or `-1` when no item is highlighted. */
  index: number
}

export type ListboxOrientation = 'vertical' | 'horizontal'
export type { ListboxMultiple }

export interface ListboxItemData {
  value: unknown
  /** The item's own disabled state, without the root's. */
  disabled: boolean
  label: string | undefined
}

export const listboxCollection = createCollection<ListboxItemData>('listbox-items')

export interface ListboxRootContext {
  id: ComputedRef<string>
  labelId: Ref<string | undefined>
  multiple: ComputedRef<ListboxMultiple>
  orientation: ComputedRef<ListboxOrientation>
  disabled: ComputedRef<boolean>
  listEl: ShallowRef<HTMLElement | null>
  /** Index of the item that holds the tab stop. */
  activeIndex: Ref<number | null>
  /** Index of the highlighted (focused) item, or `null`. */
  highlightedIndex: ComputedRef<number | null>
  isSelected: (value: unknown) => boolean
  isItemDisabled: (index: number) => boolean
  /** Whether a pointer press is passing focus from the list to an item. */
  pointerPressed: { value: boolean }
  pressItem: (index: number, modifiers: PressModifiers, event: MouseEvent | KeyboardEvent) => void
  focusList: () => void
  leaveList: (options: { unhighlight: boolean; resetTabStop: boolean }, event: Event) => void
  focusItem: (index: number, event: FocusEvent) => void
  unhighlightItem: (event?: Event) => void
  isHoldingFocus: () => boolean
  itemMounted: (element: HTMLElement | undefined, value: unknown) => void
  itemUnmounting: (element: HTMLElement | null, value: unknown) => void
  onListKeydown: (event: KeyboardEvent) => void
  isTypeaheadKey: (event: KeyboardEvent) => boolean
  /** Whether focus is moving to an item that typeahead matched. */
  isTypeaheadMatching: () => boolean
  endTypeahead: () => void
}

const RootContext = createContext<ListboxRootContext>('Listbox')
export const provideListboxRootContext = RootContext.provide
export const useListboxRootContext = RootContext.use

export interface ListboxItemContext {
  selected: ComputedRef<boolean>
}

const ItemContext = createContext<ListboxItemContext>('Listbox', 'Item')
export const provideListboxItemContext = ItemContext.provide
export const useListboxItemContext = ItemContext.use

export interface ListboxGroupContext {
  labelId: Ref<string | undefined>
}

const GroupContext = createContext<ListboxGroupContext>('Listbox', 'Group')
export const provideListboxGroupContext = GroupContext.provide
export const useListboxGroupContext = GroupContext.use
