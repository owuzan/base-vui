import {
  PopoverArrowDataAttributes,
  PopoverPopupCssVariables,
  PopoverPopupDataAttributes,
  PopoverPositionerCssVariables,
  PopoverPositionerDataAttributes,
  PopoverViewportDataAttributes,
} from '../popover/dataAttributes'

export const TooltipTriggerDataAttributes = {
  popupOpen: 'data-popup-open',
  triggerDisabled: 'data-trigger-disabled',
} as const
export const TooltipPositionerDataAttributes = PopoverPositionerDataAttributes
export const TooltipPositionerCssVariables = PopoverPositionerCssVariables
export const TooltipPopupDataAttributes = PopoverPopupDataAttributes
export const TooltipArrowDataAttributes = {
  ...PopoverArrowDataAttributes,
  instant: 'data-instant',
} as const
export const TooltipViewportDataAttributes = PopoverViewportDataAttributes
export const TooltipViewportCssVariables = PopoverPopupCssVariables
