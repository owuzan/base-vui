import { type ComputedRef, type Ref } from 'vue'
import { createContext } from '../../internal/context'

export type FormValidationMode = 'onSubmit' | 'onBlur' | 'onChange'
export type FormErrors = Record<string, string | string[] | undefined>
export type FormValues = Record<string, unknown>

export type FormSubmitEventReason = 'none'
export type FormState = Record<string, never>

/** Imperative API exposed by `Form` (Base UI `actionsRef`), reachable through a template ref. */
export interface FormActions {
  validate: (fieldName?: string) => void
}

export interface FormSubmitEventDetails {
  reason: FormSubmitEventReason
  event: Event
}

/** What a `Field.Root` registers with its `Form`. */
export interface FormFieldRegistration {
  name: () => string | undefined
  getValue: () => unknown
  /** Runs validation now. Sync validators update state before returning; async ones return a promise. */
  validate: () => void | Promise<void>
  invalid: () => boolean
  focus: () => void
  element: () => Element | null | undefined
}

export interface FormContext {
  errors: Readonly<Ref<FormErrors>>
  clearErrors: (name: string | undefined) => void
  validationMode: ComputedRef<FormValidationMode>
  submitAttempted: Readonly<Ref<boolean>>
  register: (field: FormFieldRegistration) => () => void
  getValues: () => FormValues
}

const FormContext = createContext<FormContext>('Form')
export const provideFormContext = FormContext.provide
export const useFormContext = FormContext.useOptional
