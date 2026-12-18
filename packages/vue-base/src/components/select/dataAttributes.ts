const openClosed = { open: 'data-open', closed: 'data-closed' } as const

const transition = {
  startingStyle: 'data-starting-style',
  endingStyle: 'data-ending-style',
} as const

const placement = { side: 'data-side', align: 'data-align' } as const

export const SelectTriggerDataAttributes = {
  popupOpen: 'data-popup-open',
  pressed: 'data-pressed',
  disabled: 'data-disabled',
  readonly: 'data-readonly',
  popupSide: 'data-popup-side',
  required: 'data-required',
  valid: 'data-valid',
  invalid: 'data-invalid',
  touched: 'data-touched',
  dirty: 'data-dirty',
  filled: 'data-filled',
  focused: 'data-focused',
  placeholder: 'data-placeholder',
} as const

export const SelectValueDataAttributes = { placeholder: 'data-placeholder' } as const

export const SelectIconDataAttributes = { popupOpen: 'data-popup-open' } as const

export const SelectBackdropDataAttributes = { ...openClosed, ...transition } as const

export const SelectPositionerCssVariables = {
  availableWidth: '--available-width',
  availableHeight: '--available-height',
  anchorWidth: '--anchor-width',
  anchorHeight: '--anchor-height',
  transformOrigin: '--transform-origin',
} as const

export const SelectPositionerDataAttributes = {
  ...openClosed,
  anchorHidden: 'data-anchor-hidden',
  ...placement,
  instant: 'data-instant',
} as const

export const SelectPopupDataAttributes = {
  ...openClosed,
  ...transition,
  ...placement,
  instant: 'data-instant',
} as const

export const SelectItemDataAttributes = {
  selected: 'data-selected',
  highlighted: 'data-highlighted',
  disabled: 'data-disabled',
} as const

export const SelectItemIndicatorDataAttributes = {
  selected: 'data-selected',
  ...transition,
} as const

export const SelectArrowDataAttributes = {
  ...openClosed,
  ...placement,
  uncentered: 'data-uncentered',
} as const

const scrollArrow = {
  ...transition,
  direction: 'data-direction',
  visible: 'data-visible',
  side: 'data-side',
} as const

export const SelectScrollDownArrowDataAttributes = scrollArrow

export const SelectScrollUpArrowDataAttributes = scrollArrow

export const SelectInputDataAttributes = { highlighted: 'data-highlighted' } as const

export const SelectClearDataAttributes = { disabled: 'data-disabled' } as const

export const SelectSeparatorDataAttributes = { orientation: 'data-orientation' } as const
