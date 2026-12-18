const openClosed = { open: 'data-open', closed: 'data-closed' } as const

const transition = {
  startingStyle: 'data-starting-style',
  endingStyle: 'data-ending-style',
} as const

const placement = { side: 'data-side', align: 'data-align' } as const

export const comboboxFieldStateAttributes = {
  valid: 'data-valid',
  invalid: 'data-invalid',
  touched: 'data-touched',
  dirty: 'data-dirty',
  filled: 'data-filled',
  focused: 'data-focused',
} as const

export const comboboxControlStateAttributes = {
  popupOpen: 'data-popup-open',
  pressed: 'data-pressed',
  disabled: 'data-disabled',
  readonly: 'data-readonly',
  popupSide: 'data-popup-side',
} as const

export const ComboboxArrowDataAttributes = {
  ...openClosed,
  ...placement,
  uncentered: 'data-uncentered',
} as const

export const ComboboxBackdropDataAttributes = { ...openClosed, ...transition } as const

export const ComboboxChipDataAttributes = {
  disabled: 'data-disabled',
  readonly: 'data-readonly',
} as const

export const ComboboxChipRemoveDataAttributes = { disabled: 'data-disabled' } as const

export const ComboboxClearDataAttributes = {
  popupOpen: 'data-popup-open',
  disabled: 'data-disabled',
  visible: 'data-visible',
  ...transition,
} as const

export const ComboboxInputDataAttributes = {
  ...comboboxControlStateAttributes,
  required: 'data-required',
  ...comboboxFieldStateAttributes,
  listEmpty: 'data-list-empty',
} as const

export const ComboboxInputGroupDataAttributes = {
  ...comboboxControlStateAttributes,
  ...comboboxFieldStateAttributes,
  listEmpty: 'data-list-empty',
  placeholder: 'data-placeholder',
} as const

export const ComboboxItemDataAttributes = {
  selected: 'data-selected',
  highlighted: 'data-highlighted',
  disabled: 'data-disabled',
} as const

export const ComboboxItemIndicatorDataAttributes = {
  selected: 'data-selected',
  ...transition,
} as const

export const ComboboxListDataAttributes = { empty: 'data-empty' } as const

export const ComboboxPopupDataAttributes = {
  ...openClosed,
  ...transition,
  ...placement,
  anchorHidden: 'data-anchor-hidden',
  empty: 'data-empty',
  instant: 'data-instant',
} as const

export const ComboboxPositionerCssVariables = {
  availableWidth: '--available-width',
  availableHeight: '--available-height',
  anchorWidth: '--anchor-width',
  anchorHeight: '--anchor-height',
  transformOrigin: '--transform-origin',
} as const

export const ComboboxPositionerDataAttributes = {
  ...openClosed,
  anchorHidden: 'data-anchor-hidden',
  ...placement,
  empty: 'data-empty',
  instant: 'data-instant',
} as const

export const ComboboxSeparatorDataAttributes = { orientation: 'data-orientation' } as const

export const ComboboxTriggerDataAttributes = {
  ...comboboxControlStateAttributes,
  required: 'data-required',
  ...comboboxFieldStateAttributes,
  listEmpty: 'data-list-empty',
  placeholder: 'data-placeholder',
} as const
