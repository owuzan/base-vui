import { withNamespace } from '../../internal/context'
import * as Dialog from '../dialog'

export { default as Root } from './AlertDialogRoot.vue'
export const Trigger: typeof Dialog.Trigger = withNamespace(Dialog.Trigger, 'AlertDialog')
export const Portal: typeof Dialog.Portal = withNamespace(Dialog.Portal, 'AlertDialog')
export const Backdrop: typeof Dialog.Backdrop = withNamespace(Dialog.Backdrop, 'AlertDialog')
export const Viewport: typeof Dialog.Viewport = withNamespace(Dialog.Viewport, 'AlertDialog')
export const Popup: typeof Dialog.Popup = withNamespace(Dialog.Popup, 'AlertDialog')
export const Title: typeof Dialog.Title = withNamespace(Dialog.Title, 'AlertDialog')
export const Description: typeof Dialog.Description = withNamespace(
  Dialog.Description,
  'AlertDialog',
)
export const Close: typeof Dialog.Close = withNamespace(Dialog.Close, 'AlertDialog')
export { createHandle, AlertDialogHandle, AlertDialogHandle as Handle } from './handle'
export {
  DialogBackdropDataAttributes as AlertDialogBackdropDataAttributes,
  DialogCloseDataAttributes as AlertDialogCloseDataAttributes,
  DialogPopupCssVariables as AlertDialogPopupCssVariables,
  DialogPopupDataAttributes as AlertDialogPopupDataAttributes,
  DialogTriggerDataAttributes as AlertDialogTriggerDataAttributes,
  DialogViewportDataAttributes as AlertDialogViewportDataAttributes,
} from '../dialog'
export type { AlertDialogRootProps, AlertDialogRootState } from './AlertDialogRoot.vue'
export type {
  DialogTriggerProps as AlertDialogTriggerProps,
  DialogTriggerState as AlertDialogTriggerState,
  DialogPortalProps as AlertDialogPortalProps,
  DialogPortalState as AlertDialogPortalState,
  DialogBackdropProps as AlertDialogBackdropProps,
  DialogBackdropState as AlertDialogBackdropState,
  DialogViewportProps as AlertDialogViewportProps,
  DialogViewportState as AlertDialogViewportState,
  DialogPopupProps as AlertDialogPopupProps,
  DialogPopupState as AlertDialogPopupState,
  DialogTitleProps as AlertDialogTitleProps,
  DialogTitleState as AlertDialogTitleState,
  DialogDescriptionProps as AlertDialogDescriptionProps,
  DialogDescriptionState as AlertDialogDescriptionState,
  DialogCloseProps as AlertDialogCloseProps,
  DialogCloseState as AlertDialogCloseState,
} from '../dialog'
export type {
  AlertDialogOpenChangeDetails,
  AlertDialogOpenChangeReason,
  AlertDialogOpenChangeDetails as AlertDialogRootChangeEventDetails,
  AlertDialogOpenChangeReason as AlertDialogRootChangeEventReason,
  AlertDialogRootActions,
} from './context'
