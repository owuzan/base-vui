const fieldValidityAttributes = {
  disabled: 'data-disabled',
  valid: 'data-valid',
  invalid: 'data-invalid',
  touched: 'data-touched',
  dirty: 'data-dirty',
  filled: 'data-filled',
  focused: 'data-focused',
} as const

const transitionAttributes = {
  startingStyle: 'data-starting-style',
  endingStyle: 'data-ending-style',
} as const

export const FieldRootDataAttributes = fieldValidityAttributes
export const FieldLabelDataAttributes = fieldValidityAttributes
export const FieldControlDataAttributes = fieldValidityAttributes
export const FieldDescriptionDataAttributes = fieldValidityAttributes
export const FieldItemDataAttributes = fieldValidityAttributes
export const FieldErrorDataAttributes = { ...fieldValidityAttributes, ...transitionAttributes }
