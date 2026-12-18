import { type ComputedRef, type Ref, type ShallowRef } from 'vue'
import type { ChangeDetails } from '../../utils/changeEventDetails'
import type { FieldControlApi } from '../field'
import { createContext } from '../../internal/context'

export type NumberFieldChangeReason =
  | 'input-change'
  | 'input-clear'
  | 'input-blur'
  | 'input-paste'
  | 'keyboard'
  | 'increment-press'
  | 'decrement-press'
  | 'wheel'
  | 'scrub'
  | 'none'

export type NumberFieldCommitReason = Exclude<
  NumberFieldChangeReason,
  'input-change' | 'input-paste'
>

export type NumberFieldChangeEventDetails = ChangeDetails<
  NumberFieldChangeReason,
  Event | undefined
> & { direction?: 1 | -1 }

export type NumberFieldCommitEventDetails = ChangeDetails<
  NumberFieldCommitReason,
  Event | undefined
>

export interface NumberFieldRootState {
  value: number | null
  inputValue: string
  required: boolean
  disabled: boolean
  readOnly: boolean
  scrubbing: boolean
  touched: boolean
  dirty: boolean
  valid: boolean | null
  filled: boolean
  focused: boolean
}

export type NumberFieldGroupState = NumberFieldRootState
export type NumberFieldIncrementState = NumberFieldRootState
export type NumberFieldDecrementState = NumberFieldRootState
export type NumberFieldInputState = NumberFieldRootState
export type NumberFieldScrubAreaState = NumberFieldRootState
export type NumberFieldScrubAreaCursorState = NumberFieldRootState

export interface NumberFieldRootContext {
  value: ComputedRef<number | null>
  inputValue: Ref<string>
  /** `false` while the input holds unsynced typed text. */
  allowInputSync: Ref<boolean>
  /** Re-formats the input text from the value and resumes syncing. */
  syncInputValue: () => void
  min: ComputedRef<number | undefined>
  max: ComputedRef<number | undefined>
  disabled: ComputedRef<boolean>
  readOnly: ComputedRef<boolean>
  required: ComputedRef<boolean>
  scrubbing: Ref<boolean>
  allowWheelScrub: ComputedRef<boolean>
  allowOutOfRange: ComputedRef<boolean>
  inputMode: ComputedRef<'numeric' | 'decimal' | 'text'>
  allowedChars: ComputedRef<Set<string>>
  decimalSeparator: ComputedRef<string>
  state: ComputedRef<NumberFieldRootState>
  /** Data attributes shared by every part. */
  stateAttrs: ComputedRef<Record<string, string | undefined>>
  field: FieldControlApi
  inputEl: ShallowRef<HTMLInputElement | null>
  /** Focuses the input with the caret at the end of its text. */
  focusInput: () => void
  /** Validates and applies a value; `direction` marks a step. Returns whether `valueChange` was applied. */
  setValue: (
    value: number | null,
    reason: NumberFieldChangeReason,
    event?: Event,
    options?: { direction?: 1 | -1; steps?: number },
  ) => boolean
  /** Steps by the amount the event's modifier keys select; an empty field is seeded with 0. */
  incrementValue: (
    direction: 1 | -1,
    reason: NumberFieldChangeReason,
    event?: Event,
    options?: { steps?: number; currentValue?: number | null },
  ) => boolean
  /** Emits `valueCommitted` with the current value and clears the pending commit. */
  commitValue: (reason: NumberFieldCommitReason, event?: Event) => void
  /** Whether a change was applied since the last commit. */
  hasPendingCommit: () => boolean
  parse: (text: string) => number | null
  format: (value: number | null) => string
  formatOptions: ComputedRef<Intl.NumberFormatOptions | undefined>
}

const RootContext = createContext<NumberFieldRootContext>('NumberField')
export const provideNumberFieldRootContext = RootContext.provide

export const useNumberFieldRootContext = RootContext.use

export interface NumberFieldScrubAreaContext {
  scrubbing: Ref<boolean>
  isTouchInput: Ref<boolean>
  isPointerLockDenied: Ref<boolean>
  cursorPosition: Ref<{ x: number; y: number }>
  direction: ComputedRef<'horizontal' | 'vertical'>
}

const ScrubAreaContext = createContext<NumberFieldScrubAreaContext>('NumberField', 'ScrubArea')
export const provideNumberFieldScrubAreaContext = ScrubAreaContext.provide

export const useNumberFieldScrubAreaContext = ScrubAreaContext.use
