import type { ComputedRef } from 'vue'
import { createCollection } from '../../internal/composite'
import { createContext } from '../../internal/context'
import type { ChangeDetails } from '../../utils'
import type { FieldState } from '../field'

export type OTPFieldValidationType = 'numeric' | 'alpha' | 'alphanumeric' | 'none'

export type OTPFieldChangeReason = 'input-change' | 'input-clear' | 'input-paste' | 'keyboard'

export type OTPFieldChangeEventDetails = ChangeDetails<OTPFieldChangeReason, Event>

export type OTPFieldCompleteReason = 'input-change' | 'input-paste'
export type OTPFieldInvalidReason = 'input-change' | 'input-paste'

export interface OTPFieldCompleteEventDetails {
  reason: OTPFieldCompleteReason
  event: Event
}

export interface OTPFieldInvalidEventDetails {
  reason: OTPFieldInvalidReason
  event: Event
}

export interface OTPFieldRootState extends FieldState {
  value: string
  length: number
  complete: boolean
  readOnly: boolean
  required: boolean
}

export interface OTPFieldRootContext {
  value: ComputedRef<string>
  length: ComputedRef<number>
  id: ComputedRef<string>
  form: ComputedRef<string | undefined>
  mask: ComputedRef<boolean>
  inputMode: ComputedRef<string | undefined>
  autoComplete: ComputedRef<string>
  /** Native `pattern` of a single slot. */
  pattern: ComputedRef<string | undefined>
  disabled: ComputedRef<boolean>
  readOnly: ComputedRef<boolean>
  required: ComputedRef<boolean>
  invalid: ComputedRef<boolean>
  /** The slot that is in the tab order. */
  activeIndex: ComputedRef<number>
  /** `aria-labelledby` for the slots when the Root has no explicit one. */
  inputAriaLabelledBy: ComputedRef<string | undefined>
  state: ComputedRef<OTPFieldRootState>
  stateAttrs: ComputedRef<Record<string, string | undefined>>
  validationType: ComputedRef<OTPFieldValidationType>
  normalizeValue: ComputedRef<((value: string) => string) | undefined>
  focusInput: (index: number) => void
  /** Normalizes user text; emits `valueInvalid` when characters are rejected. */
  normalizeInput: (raw: string, reason: OTPFieldInvalidReason, event: Event) => string
  /** Applies a value; returns the stored value, or `null` when nothing changed or it was canceled. */
  setValue: (
    next: string,
    reason: OTPFieldChangeReason,
    event: Event,
    focusIndex?: number,
  ) => string | null
  handleInputFocus: (index: number, event: FocusEvent) => void
  handleInputBlur: (event: FocusEvent) => void
}

export const OTPFieldCollection = createCollection('otp-field')

const RootContext = createContext<OTPFieldRootContext>('OTPField')
export const provideOTPFieldRootContext = RootContext.provide
export const useOTPFieldRootContext = RootContext.use
