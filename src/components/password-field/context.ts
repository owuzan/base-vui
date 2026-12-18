import type { ComputedRef, Ref, ShallowRef } from 'vue'
import { createContext } from '../../internal/context'
import type { TransitionStatus } from '../../internal/transition'
import type { ChangeDetails } from '../../utils'
import type { FieldState } from '../field/context'

export interface PasswordFieldRootState extends FieldState {
  /** Whether the password is currently revealed as plain text. */
  revealed: boolean
}

export type PasswordFieldGroupState = PasswordFieldRootState
export type PasswordFieldInputState = PasswordFieldRootState

export interface PasswordFieldToggleState {
  revealed: boolean
  disabled: boolean
}

export interface PasswordFieldToggleIndicatorState {
  revealed: boolean
  disabled: boolean
  transitionStatus: TransitionStatus
}

export type PasswordFieldRootChangeEventReason = 'none' | 'form-submit' | 'form-reset'
export type PasswordFieldRootChangeEventDetails = ChangeDetails<PasswordFieldRootChangeEventReason>

export interface PasswordFieldRootContext {
  state: ComputedRef<PasswordFieldRootState>
  /** Toggle flips, form submit hides, form reset restores the initial visibility. */
  requestRevealed: (
    reason: PasswordFieldRootChangeEventReason,
    event: Event,
    trigger?: Element,
  ) => void
  /** The id the input renders with, used by the toggle's `aria-controls`. */
  inputId: ComputedRef<string | undefined>
  /** Root's `id`, which the input falls back to. */
  rootId: () => string | undefined
  renderedInputId: Ref<string | undefined>
  inputEl: ShallowRef<HTMLInputElement | null>
}

const RootContext = createContext<PasswordFieldRootContext>('PasswordField')
export const providePasswordFieldRootContext = RootContext.provide
export const usePasswordFieldRootContext = RootContext.use

const ToggleContext = createContext<ComputedRef<boolean>>('PasswordField', 'Toggle')
export const providePasswordFieldToggleContext = ToggleContext.provide
export const useOptionalPasswordFieldToggleContext = ToggleContext.useOptional
