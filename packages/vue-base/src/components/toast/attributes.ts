export const ToastRootDataAttributes = {
  expanded: 'data-expanded',
  limited: 'data-limited',
  type: 'data-type',
  swiping: 'data-swiping',
  swipeDirection: 'data-swipe-direction',
  startingStyle: 'data-starting-style',
  endingStyle: 'data-ending-style',
} as const

export const ToastRootCssVariables = {
  index: '--toast-index',
  offsetY: '--toast-offset-y',
  height: '--toast-height',
  swipeMovementX: '--toast-swipe-movement-x',
  swipeMovementY: '--toast-swipe-movement-y',
} as const

export const ToastViewportDataAttributes = { expanded: 'data-expanded' } as const

export const ToastViewportCssVariables = { frontmostHeight: '--toast-frontmost-height' } as const

export const ToastContentDataAttributes = {
  expanded: 'data-expanded',
  behind: 'data-behind',
} as const

export const ToastTitleDataAttributes = { type: 'data-type' } as const
export const ToastDescriptionDataAttributes = { type: 'data-type' } as const
export const ToastCloseDataAttributes = { type: 'data-type' } as const
export const ToastActionDataAttributes = { type: 'data-type' } as const

export const ToastPositionerDataAttributes = {
  anchorHidden: 'data-anchor-hidden',
  side: 'data-side',
  align: 'data-align',
} as const

export const ToastPositionerCssVariables = {
  availableWidth: '--available-width',
  availableHeight: '--available-height',
  anchorWidth: '--anchor-width',
  anchorHeight: '--anchor-height',
  transformOrigin: '--transform-origin',
} as const

export const ToastArrowDataAttributes = {
  side: 'data-side',
  align: 'data-align',
  uncentered: 'data-uncentered',
} as const
