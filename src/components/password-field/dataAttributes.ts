const fieldAttributes = {
  revealed: 'data-revealed',
  disabled: 'data-disabled',
  valid: 'data-valid',
  invalid: 'data-invalid',
  touched: 'data-touched',
  dirty: 'data-dirty',
  filled: 'data-filled',
  focused: 'data-focused',
} as const

export const PasswordFieldGroupDataAttributes = fieldAttributes
export const PasswordFieldInputDataAttributes = fieldAttributes
export const PasswordFieldToggleDataAttributes = {
  revealed: 'data-revealed',
  disabled: 'data-disabled',
} as const
export const PasswordFieldToggleIndicatorDataAttributes = {
  revealed: 'data-revealed',
  disabled: 'data-disabled',
  startingStyle: 'data-starting-style',
  endingStyle: 'data-ending-style',
} as const
