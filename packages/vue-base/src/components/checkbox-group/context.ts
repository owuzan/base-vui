import { type ComputedRef } from 'vue'
import type { FieldControlChangeEventDetails, FieldState } from '../field'
import { createContext } from '../../internal/context'

export type CheckboxGroupChangeEventReason = 'none'
export type CheckboxGroupChangeEventDetails = FieldControlChangeEventDetails

export interface CheckboxGroupChild {
  value: () => string
  id: () => string
  disabled: () => boolean
}

export interface CheckboxGroupContext {
  value: ComputedRef<string[]>
  allValues: ComputedRef<string[]>
  disabled: ComputedRef<boolean>
  name: ComputedRef<string | undefined>
  fieldState: ComputedRef<FieldState>
  /** `details` are the checkbox's own change details, shared so canceling either cancels both. */
  setItemChecked: (
    itemValue: string,
    checked: boolean,
    event: Event,
    details?: CheckboxGroupChangeEventDetails,
  ) => boolean
  toggleParent: (event: Event, details?: CheckboxGroupChangeEventDetails) => boolean
  registerChild: (child: CheckboxGroupChild) => () => void
  childIds: ComputedRef<string[]>
  onFocus: () => void
  onBlur: () => void
}

const GroupContext = createContext<CheckboxGroupContext>('CheckboxGroup')
export const provideCheckboxGroupContext = GroupContext.provide

export const useCheckboxGroupContext = GroupContext.useOptional
