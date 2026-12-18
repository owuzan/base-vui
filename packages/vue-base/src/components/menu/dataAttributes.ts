const openAttributes = { open: 'data-open', closed: 'data-closed' } as const
const transitionAttributes = {
  startingStyle: 'data-starting-style',
  endingStyle: 'data-ending-style',
} as const
const placementAttributes = { side: 'data-side', align: 'data-align' } as const
const checkableItemAttributes = {
  checked: 'data-checked',
  unchecked: 'data-unchecked',
  disabled: 'data-disabled',
  highlighted: 'data-highlighted',
} as const
const itemIndicatorAttributes = {
  checked: 'data-checked',
  unchecked: 'data-unchecked',
  highlighted: 'data-highlighted',
  disabled: 'data-disabled',
  ...transitionAttributes,
} as const

export const MenuTriggerDataAttributes = {
  popupOpen: 'data-popup-open',
  pressed: 'data-pressed',
  disabled: 'data-disabled',
} as const

export const MenuBackdropDataAttributes = {
  ...openAttributes,
  ...transitionAttributes,
} as const

export const MenuPositionerDataAttributes = {
  ...openAttributes,
  nested: 'data-nested',
  anchorHidden: 'data-anchor-hidden',
  ...placementAttributes,
} as const

export const MenuPositionerCssVariables = {
  availableWidth: '--available-width',
  availableHeight: '--available-height',
  anchorWidth: '--anchor-width',
  anchorHeight: '--anchor-height',
  transformOrigin: '--transform-origin',
  positionerWidth: '--positioner-width',
  positionerHeight: '--positioner-height',
} as const

export const MenuPopupDataAttributes = {
  ...openAttributes,
  nested: 'data-nested',
  ...transitionAttributes,
  ...placementAttributes,
  instant: 'data-instant',
} as const

export const MenuArrowDataAttributes = {
  ...openAttributes,
  ...placementAttributes,
  uncentered: 'data-uncentered',
} as const

export const MenuItemDataAttributes = {
  highlighted: 'data-highlighted',
  disabled: 'data-disabled',
} as const

export const MenuLinkItemDataAttributes = { highlighted: 'data-highlighted' } as const

export const MenuCheckboxItemDataAttributes = checkableItemAttributes

export const MenuCheckboxItemIndicatorDataAttributes = itemIndicatorAttributes

export const MenuRadioGroupDataAttributes = { disabled: 'data-disabled' } as const

export const MenuRadioItemDataAttributes = checkableItemAttributes

export const MenuRadioItemIndicatorDataAttributes = itemIndicatorAttributes

export const MenuSeparatorDataAttributes = { orientation: 'data-orientation' } as const

export const MenuSubmenuTriggerDataAttributes = {
  popupOpen: 'data-popup-open',
  highlighted: 'data-highlighted',
  disabled: 'data-disabled',
} as const

export const MenuViewportDataAttributes = {
  current: 'data-current',
  previous: 'data-previous',
  activationDirection: 'data-activation-direction',
  transitioning: 'data-transitioning',
  instant: 'data-instant',
} as const

export const MenuViewportCssVariables = {
  popupWidth: '--popup-width',
  popupHeight: '--popup-height',
} as const

export const MenuInputDataAttributes = { highlighted: 'data-highlighted' } as const

export const MenuClearDataAttributes = { disabled: 'data-disabled' } as const
