const transition = {
  startingStyle: 'data-starting-style',
  endingStyle: 'data-ending-style',
} as const

const openClosed = { open: 'data-open', closed: 'data-closed' } as const

export const DialogTriggerDataAttributes = {
  disabled: 'data-disabled',
  popupOpen: 'data-popup-open',
} as const

export const DialogBackdropDataAttributes = { ...openClosed, ...transition } as const

export const DialogPopupDataAttributes = {
  ...openClosed,
  ...transition,
  nested: 'data-nested',
  nestedDialogOpen: 'data-nested-dialog-open',
} as const

export const DialogViewportDataAttributes = DialogPopupDataAttributes

export const DialogCloseDataAttributes = { disabled: 'data-disabled' } as const

export const DialogPopupCssVariables = { nestedDialogs: '--nested-dialogs' } as const
