import { type ComputedRef } from 'vue'
import type { TransitionStatus } from '../../internal/transition'
import type { FieldState } from '../field'
import { createContext } from '../../internal/context'

export interface CheckboxRootState extends FieldState {
  checked: boolean
  indeterminate: boolean
  readOnly: boolean
  required: boolean
}

export interface CheckboxIndicatorState extends CheckboxRootState {
  transitionStatus: TransitionStatus
}

export interface CheckboxRootContext {
  state: ComputedRef<CheckboxRootState>
  /** `data-*` attributes shared by the root and the indicator. */
  stateAttrs: ComputedRef<Record<string, string | undefined>>
}

const RootContext = createContext<CheckboxRootContext>('Checkbox')
export const provideCheckboxRootContext = RootContext.provide
export const useCheckboxRootContext = RootContext.use
