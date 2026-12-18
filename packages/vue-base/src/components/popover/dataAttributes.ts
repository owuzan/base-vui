const openAttributes = { open: 'data-open', closed: 'data-closed' } as const
const transitionAttributes = {
  startingStyle: 'data-starting-style',
  endingStyle: 'data-ending-style',
} as const
const placementAttributes = { side: 'data-side', align: 'data-align' } as const

export const PopoverTriggerDataAttributes = {
  popupOpen: 'data-popup-open',
  pressed: 'data-pressed',
  disabled: 'data-disabled',
} as const

export const PopoverBackdropDataAttributes = {
  ...openAttributes,
  ...transitionAttributes,
} as const

export const PopoverPositionerDataAttributes = {
  ...openAttributes,
  anchorHidden: 'data-anchor-hidden',
  ...placementAttributes,
} as const

export const PopoverPositionerCssVariables = {
  availableWidth: '--available-width',
  availableHeight: '--available-height',
  anchorWidth: '--anchor-width',
  anchorHeight: '--anchor-height',
  transformOrigin: '--transform-origin',
  positionerWidth: '--positioner-width',
  positionerHeight: '--positioner-height',
} as const

export const PopoverPopupDataAttributes = {
  ...openAttributes,
  ...transitionAttributes,
  ...placementAttributes,
  instant: 'data-instant',
} as const

export const PopoverPopupCssVariables = {
  popupWidth: '--popup-width',
  popupHeight: '--popup-height',
} as const

export const PopoverArrowDataAttributes = {
  ...openAttributes,
  ...placementAttributes,
  uncentered: 'data-uncentered',
} as const

export const PopoverViewportDataAttributes = {
  current: 'data-current',
  previous: 'data-previous',
  activationDirection: 'data-activation-direction',
  transitioning: 'data-transitioning',
  instant: 'data-instant',
} as const

export const PopoverViewportCssVariables = PopoverPopupCssVariables
