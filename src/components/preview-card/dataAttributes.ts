import {
  PopoverArrowDataAttributes,
  PopoverBackdropDataAttributes,
  PopoverPopupCssVariables,
  PopoverPositionerCssVariables,
  PopoverPositionerDataAttributes,
  PopoverViewportDataAttributes,
} from '../popover/dataAttributes'

export const PreviewCardTriggerDataAttributes = { popupOpen: 'data-popup-open' } as const
export const PreviewCardBackdropDataAttributes = PopoverBackdropDataAttributes
export const PreviewCardPositionerDataAttributes = PopoverPositionerDataAttributes
export const PreviewCardPositionerCssVariables = PopoverPositionerCssVariables
export const PreviewCardPopupDataAttributes = {
  open: 'data-open',
  closed: 'data-closed',
  startingStyle: 'data-starting-style',
  endingStyle: 'data-ending-style',
  side: 'data-side',
  align: 'data-align',
} as const
export const PreviewCardArrowDataAttributes = PopoverArrowDataAttributes
export const PreviewCardViewportDataAttributes = PopoverViewportDataAttributes
export const PreviewCardViewportCssVariables = PopoverPopupCssVariables
