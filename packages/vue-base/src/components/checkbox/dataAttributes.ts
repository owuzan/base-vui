const fieldAttributes = {
  valid: 'data-valid',
  invalid: 'data-invalid',
  touched: 'data-touched',
  dirty: 'data-dirty',
  filled: 'data-filled',
  focused: 'data-focused',
} as const

/** Data attributes shared by the parts of Checkbox, Radio and Switch. */
export const checkableDataAttributes = {
  checked: 'data-checked',
  unchecked: 'data-unchecked',
  disabled: 'data-disabled',
  readonly: 'data-readonly',
  required: 'data-required',
  ...fieldAttributes,
} as const

export const transitionDataAttributes = {
  startingStyle: 'data-starting-style',
  endingStyle: 'data-ending-style',
} as const

export const CheckboxRootDataAttributes = {
  ...checkableDataAttributes,
  indeterminate: 'data-indeterminate',
} as const

export const CheckboxIndicatorDataAttributes = {
  ...CheckboxRootDataAttributes,
  ...transitionDataAttributes,
} as const
