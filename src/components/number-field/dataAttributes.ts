const numberFieldAttributes = {
  scrubbing: 'data-scrubbing',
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

export const NumberFieldRootDataAttributes = numberFieldAttributes
export const NumberFieldGroupDataAttributes = numberFieldAttributes
export const NumberFieldInputDataAttributes = numberFieldAttributes
export const NumberFieldIncrementDataAttributes = numberFieldAttributes
export const NumberFieldDecrementDataAttributes = numberFieldAttributes
export const NumberFieldScrubAreaDataAttributes = numberFieldAttributes
export const NumberFieldScrubAreaCursorDataAttributes = numberFieldAttributes
