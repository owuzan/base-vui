const fieldAttributes = {
  disabled: 'data-disabled',
  readonly: 'data-readonly',
  required: 'data-required',
  valid: 'data-valid',
  invalid: 'data-invalid',
  touched: 'data-touched',
  dirty: 'data-dirty',
  filled: 'data-filled',
  focused: 'data-focused',
} as const

export const OTPFieldRootDataAttributes = { complete: 'data-complete', ...fieldAttributes } as const
export const OTPFieldInputDataAttributes = {
  complete: 'data-complete',
  ...fieldAttributes,
} as const
export const OTPFieldSeparatorDataAttributes = { orientation: 'data-orientation' } as const
