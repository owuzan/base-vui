import {
  DialogBackdropDataAttributes,
  DialogCloseDataAttributes,
  DialogTriggerDataAttributes,
} from '../dialog/dataAttributes'

export const DrawerTriggerDataAttributes = DialogTriggerDataAttributes
export const DrawerCloseDataAttributes = DialogCloseDataAttributes
export const DrawerBackdropDataAttributes = {
  ...DialogBackdropDataAttributes,
  swiping: 'data-swiping',
  swipeDismiss: 'data-swipe-dismiss',
} as const

export const DrawerBackdropCssVariables = {
  swipeProgress: '--drawer-swipe-progress',
  swipeStrength: '--drawer-swipe-strength',
  height: '--drawer-height',
} as const

export const DrawerIndentDataAttributes = {
  active: 'data-active',
  inactive: 'data-inactive',
} as const
export const DrawerIndentBackgroundDataAttributes = DrawerIndentDataAttributes

export const DrawerIndentCssVariables = {
  swipeProgress: '--drawer-swipe-progress',
  height: '--drawer-height',
} as const

export const DrawerPopupDataAttributes = {
  ...DialogBackdropDataAttributes,
  expanded: 'data-expanded',
  nestedDrawerOpen: 'data-nested-drawer-open',
  nestedDrawerSwiping: 'data-nested-drawer-swiping',
  swipeDismiss: 'data-swipe-dismiss',
  swipeDirection: 'data-swipe-direction',
  swiping: 'data-swiping',
} as const

export const DrawerPopupCssVariables = {
  nestedDrawers: '--nested-drawers',
  height: '--drawer-height',
  frontmostHeight: '--drawer-frontmost-height',
  swipeMovementX: '--drawer-swipe-movement-x',
  swipeMovementY: '--drawer-swipe-movement-y',
  snapPointOffset: '--drawer-snap-point-offset',
  swipeStrength: '--drawer-swipe-strength',
} as const

export const DrawerSwipeAreaDataAttributes = {
  open: 'data-open',
  closed: 'data-closed',
  disabled: 'data-disabled',
  swipeDirection: 'data-swipe-direction',
  swiping: 'data-swiping',
} as const

export const DrawerViewportDataAttributes = {
  ...DialogBackdropDataAttributes,
  nested: 'data-nested',
} as const

export const DrawerViewportCssVariables = { keyboardInset: '--drawer-keyboard-inset' } as const
