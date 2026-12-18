import { type ComputedRef, type Ref } from 'vue'
import type { TransitionStatus } from '../../internal/transition'
import { createContext } from '../../internal/context'
import type { ChangeDetails } from '../../utils'

export type CollapsibleChangeReason = 'trigger-press' | 'none'

export type CollapsibleChangeEventDetails = ChangeDetails<CollapsibleChangeReason>

export interface CollapsibleRootState {
  open: boolean
  disabled: boolean
  transitionStatus: TransitionStatus
}

export interface CollapsibleTriggerState {
  open: boolean
  disabled: boolean
  transitionStatus: TransitionStatus
}

export type CollapsiblePanelState = CollapsibleRootState

export interface CollapsibleContext {
  open: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  panelId: Ref<string>
  transitionStatus: Ref<TransitionStatus>
  setOpen: (open: boolean, details: CollapsibleChangeEventDetails) => void
}

const RootContext = createContext<CollapsibleContext>('Collapsible')
export const provideCollapsibleContext = RootContext.provide
export const useCollapsibleContext = RootContext.use
