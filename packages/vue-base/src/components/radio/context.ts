import { type ComputedRef } from 'vue'
import type { TransitionStatus } from '../../internal/transition'
import type { FieldState } from '../field'
import { createContext } from '../../internal/context'

export interface RadioRootState extends FieldState {
  checked: boolean
  readOnly: boolean
  required: boolean
}

export interface RadioIndicatorState extends RadioRootState {
  transitionStatus: TransitionStatus
}

export interface RadioRootContext {
  state: ComputedRef<RadioRootState>
  stateAttrs: ComputedRef<Record<string, string | undefined>>
}

const RootContext = createContext<RadioRootContext>('Radio')
export const provideRadioRootContext = RootContext.provide
export const useRadioRootContext = RootContext.use
