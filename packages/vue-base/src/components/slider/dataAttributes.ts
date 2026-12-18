const sliderAttributes = {
  dragging: 'data-dragging',
  orientation: 'data-orientation',
  disabled: 'data-disabled',
  valid: 'data-valid',
  invalid: 'data-invalid',
  touched: 'data-touched',
  dirty: 'data-dirty',
  focused: 'data-focused',
} as const

export const SliderRootDataAttributes = sliderAttributes
export const SliderValueDataAttributes = sliderAttributes
export const SliderControlDataAttributes = sliderAttributes
export const SliderTrackDataAttributes = sliderAttributes
export const SliderIndicatorDataAttributes = sliderAttributes
export const SliderThumbDataAttributes = { index: 'data-index', ...sliderAttributes } as const
