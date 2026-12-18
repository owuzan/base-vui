import { computed, type ComputedRef } from 'vue'
import { createCollection } from '../../internal/composite'
import type { FieldControlChangeEventDetails, FieldState } from '../field'
import { createContext } from '../../internal/context'

export type RadioGroupChangeEventReason = 'none'
export type RadioGroupChangeEventDetails = FieldControlChangeEventDetails

export const radioCollection = createCollection<{
  value: unknown
  input: HTMLInputElement | null
  disabled: boolean
}>('radio-group')

export interface RadioGroupContext {
  value: ComputedRef<unknown>
  name: ComputedRef<string | undefined>
  form: ComputedRef<string | undefined>
  disabled: ComputedRef<boolean>
  readOnly: ComputedRef<boolean>
  required: ComputedRef<boolean>
  fieldState: ComputedRef<FieldState>
  setValue: (value: unknown, event: Event) => boolean
  getTabIndex: (index: number) => 0 | -1
  highlight: (index: number) => void
  onFocus: () => void
  onBlur: () => void
}

/** Base UI's `serializeValue`: the `value` attribute of a radio's hidden input. */
export function serializeRadioValue(value: unknown): string {
  if (value == null) return ''
  if (typeof value === 'string') return value
  try {
    return JSON.stringify(value)
  } catch {
    return String(value)
  }
}

const GroupContext = createContext<RadioGroupContext>('RadioGroup')
export const provideRadioGroupContext = GroupContext.provide

/**
 * The enclosing `RadioGroup`, or Base UI's inert default for a standalone `Radio.Root`, whose
 * checked value is `''` (so a standalone radio is checked only when its `value` is `''`).
 */
export function useRadioGroupContext(): RadioGroupContext {
  return GroupContext.useOptional() ?? createStandaloneContext()
}

function createStandaloneContext(): RadioGroupContext {
  const no = computed(() => false)
  const none = computed(() => undefined)
  return {
    value: computed(() => ''),
    name: none,
    form: none,
    disabled: no,
    readOnly: no,
    required: no,
    fieldState: computed(() => ({
      disabled: false,
      touched: false,
      dirty: false,
      valid: null,
      filled: false,
      focused: false,
    })),
    setValue: () => false,
    getTabIndex: () => 0,
    highlight: () => {},
    onFocus: () => {},
    onBlur: () => {},
  }
}
