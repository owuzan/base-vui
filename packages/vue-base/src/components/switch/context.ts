import { type ComputedRef } from 'vue'
import type { FieldState } from '../field'
import { createContext } from '../../internal/context'

export interface SwitchRootState extends FieldState {
  checked: boolean
  readOnly: boolean
  required: boolean
}

export type SwitchThumbState = SwitchRootState

export interface SwitchRootContext {
  state: ComputedRef<SwitchRootState>
  stateAttrs: ComputedRef<Record<string, string | undefined>>
}

const RootContext = createContext<SwitchRootContext>('Switch')
export const provideSwitchRootContext = RootContext.provide
export const useSwitchRootContext = RootContext.use
