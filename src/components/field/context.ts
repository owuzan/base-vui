import { type ComputedRef, type Ref, type ShallowRef } from 'vue'
import type { FormValidationMode, FormValues } from '../form/context'
import { createContext } from '../../internal/context'

export type FieldValidationMode = FormValidationMode

export type FieldValidityKey =
  | 'badInput'
  | 'customError'
  | 'patternMismatch'
  | 'rangeOverflow'
  | 'rangeUnderflow'
  | 'stepMismatch'
  | 'tooLong'
  | 'tooShort'
  | 'typeMismatch'
  | 'valid'
  | 'valueMissing'

/** A copy of the control's `ValidityState`; `valid` is `null` until the field is validated. */
export type FieldValidityFlags = { [K in Exclude<FieldValidityKey, 'valid'>]: boolean } & {
  valid: boolean | null
}

export interface FieldValidityData {
  state: FieldValidityFlags
  error: string
  errors: string[]
  value: unknown
  initialValue: unknown
}

export type FieldValidateResult = string | string[] | null | undefined | void
export type FieldValidate = (
  value: unknown,
  formValues: FormValues,
) => FieldValidateResult | Promise<FieldValidateResult>

export interface FieldState {
  disabled: boolean
  touched: boolean
  dirty: boolean
  valid: boolean | null
  filled: boolean
  focused: boolean
}

export type FieldRootState = FieldState
export type FieldLabelState = FieldState
export type FieldDescriptionState = FieldState
export type FieldControlState = FieldState
export type FieldItemState = FieldState

/** Imperative API exposed by `Field.Root` (Base UI `actionsRef`), reachable through a template ref. */
export interface FieldRootActions {
  validate: () => void | Promise<void>
}

/** What a control registers with its `Field.Root` (done by `useFieldControl`). */
export interface FieldControlRegistration {
  getValue: () => unknown
  /** Element whose native `validity` is read and on which custom validity is set. */
  validationElement: () => HTMLElement | null | undefined
  /** Element focused when the field is the first invalid one on submit. */
  focusElement: () => HTMLElement | null | undefined
  /** The control's own `name`, used when `Field.Root` has none. */
  name?: () => string | undefined
}

export interface FieldRootContext {
  name: ComputedRef<string | undefined>
  disabled: ComputedRef<boolean>
  /** Combined invalid state: `invalid` prop, a `Form` error for this name, or failed validation. */
  invalid: ComputedRef<boolean>
  state: ComputedRef<FieldState>
  validityData: Readonly<Ref<FieldValidityData>>
  /** Server error from `Form` `errors` for this field's name. */
  formError: ComputedRef<string | string[] | undefined>
  validationMode: ComputedRef<FieldValidationMode>
  validationDebounceTime: ComputedRef<number>
  control: Readonly<ShallowRef<FieldControlRegistration | null>>
  registerControl: (control: FieldControlRegistration) => () => void
  setFocused: (value: boolean) => void
  setTouched: (value: boolean) => void
  /** Runs full validation now. */
  validate: () => void | Promise<void>
  /** Called by controls after their value changed: clears form errors and validates per mode. */
  handleValueChange: () => void
  /** Called by controls on blur: marks touched and validates in `onBlur` mode. */
  handleBlur: () => void
}

/** Ids shared between a control and its label/description/error. `Field.Item` provides its own. */
export interface FieldLabelableContext {
  controlId: Ref<string | undefined>
  labelId: Ref<string | undefined>
  messageIds: Ref<string[]>
  addMessageId: (id: string) => () => void
}

export interface FieldItemContext {
  disabled: ComputedRef<boolean>
}

const RootContext = createContext<FieldRootContext>('Field')
export const provideFieldRootContext = RootContext.provide
export const useFieldRootContext = RootContext.use
/** The nearest `Field.Root` context, or `null` outside a field. */
export const useFieldContext = RootContext.useOptional

const LabelableContext = createContext<FieldLabelableContext>('Field', 'Labelable')
export const provideFieldLabelableContext = LabelableContext.provide
export const useFieldLabelableContext = LabelableContext.useOptional

const ItemContext = createContext<FieldItemContext>('Field', 'Item')
export const provideFieldItemContext = ItemContext.provide
export const useFieldItemContext = ItemContext.useOptional
