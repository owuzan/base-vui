import { type ComputedRef, type Ref } from 'vue'
import { createCollection } from '../../internal/composite'
import type { TransitionStatus } from '../../internal/transition'
import { createContext } from '../../internal/context'
import type { ChangeDetails } from '../../utils'

export type AccordionValue = unknown[]
export type AccordionOrientation = 'horizontal' | 'vertical'
export type AccordionChangeReason = 'trigger-press' | 'none'

export type AccordionChangeEventDetails = ChangeDetails<AccordionChangeReason>

export interface AccordionRootState {
  value: AccordionValue
  disabled: boolean
  /** @deprecated No longer affects keyboard focus behavior. */
  orientation: AccordionOrientation
}

export interface AccordionItemState extends AccordionRootState {
  open: boolean
  /** Whether the item's panel is currently hidden. */
  hidden: boolean
  index: number
}

export interface AccordionPanelState extends AccordionItemState {
  transitionStatus: TransitionStatus
}

export const accordionItemCollection = createCollection('accordion-item')

export interface AccordionRootContext {
  value: ComputedRef<AccordionValue>
  disabled: ComputedRef<boolean>
  orientation: ComputedRef<AccordionOrientation>
  keepMounted: ComputedRef<boolean>
  hiddenUntilFound: ComputedRef<boolean>
  setItemOpen: (itemValue: unknown, open: boolean, details: AccordionChangeEventDetails) => void
}

export interface AccordionItemContext {
  open: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  index: ComputedRef<number>
  state: ComputedRef<AccordionItemState>
  triggerId: Ref<string | undefined>
  panelId: Ref<string | undefined>
  setOpen: (open: boolean, details: AccordionChangeEventDetails) => void
}

const RootContext = createContext<AccordionRootContext>('Accordion')
const ItemContext = createContext<AccordionItemContext>('Accordion', 'Item')

export const provideAccordionRootContext = RootContext.provide

export const useAccordionRootContext = RootContext.use

export const provideAccordionItemContext = ItemContext.provide

export const useAccordionItemContext = ItemContext.use
