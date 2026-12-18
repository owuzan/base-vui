import { withNamespace } from '../../internal/context'
import * as Dialog from '../dialog'

export { default as Provider } from './DrawerProvider.vue'
export { default as Indent } from './DrawerIndent.vue'
export { default as IndentBackground } from './DrawerIndentBackground.vue'
export { default as VirtualKeyboardProvider } from './DrawerVirtualKeyboardProvider.vue'
export { default as Root } from './DrawerRoot.vue'
export { default as SwipeArea } from './DrawerSwipeArea.vue'
export { default as Backdrop } from './DrawerBackdrop.vue'
export { default as Viewport } from './DrawerViewport.vue'
export { default as Popup } from './DrawerPopup.vue'
export { default as Content } from './DrawerContent.vue'
export const Trigger: typeof Dialog.Trigger = withNamespace(Dialog.Trigger, 'Drawer')
export const Portal: typeof Dialog.Portal = withNamespace(Dialog.Portal, 'Drawer')
export const Title: typeof Dialog.Title = withNamespace(Dialog.Title, 'Drawer')
export const Description: typeof Dialog.Description = withNamespace(Dialog.Description, 'Drawer')
export const Close: typeof Dialog.Close = withNamespace(Dialog.Close, 'Drawer')
export { createHandle, DrawerHandle, DrawerHandle as Handle } from './handle'
export * from './dataAttributes'
export type { DrawerRootProps, DrawerRootState } from './DrawerRoot.vue'
export type { DrawerSwipeAreaProps, DrawerSwipeAreaState } from './DrawerSwipeArea.vue'
export type { DrawerBackdropProps, DrawerBackdropState } from './DrawerBackdrop.vue'
export type { DrawerViewportProps, DrawerViewportState } from './DrawerViewport.vue'
export type { DrawerPopupProps, DrawerPopupState } from './DrawerPopup.vue'
export type { DrawerContentProps, DrawerContentState } from './DrawerContent.vue'
export type { DrawerIndentProps, DrawerIndentState } from './DrawerIndent.vue'
export type {
  DrawerIndentBackgroundProps,
  DrawerIndentBackgroundState,
} from './DrawerIndentBackground.vue'
export type {
  DialogTriggerProps as DrawerTriggerProps,
  DialogTriggerState as DrawerTriggerState,
  DialogPortalProps as DrawerPortalProps,
  DialogPortalState as DrawerPortalState,
  DialogTitleProps as DrawerTitleProps,
  DialogTitleState as DrawerTitleState,
  DialogDescriptionProps as DrawerDescriptionProps,
  DialogDescriptionState as DrawerDescriptionState,
  DialogCloseProps as DrawerCloseProps,
  DialogCloseState as DrawerCloseState,
  DialogRootActions as DrawerRootActions,
} from '../dialog'
export type {
  DrawerOpenChangeDetails,
  DrawerOpenChangeReason,
  DrawerOpenChangeDetails as DrawerRootChangeEventDetails,
  DrawerOpenChangeReason as DrawerRootChangeEventReason,
  DrawerProviderProps,
  DrawerProviderState,
  DrawerSnapPoint,
  DrawerSnapPoint as DrawerRootSnapPoint,
  DrawerSnapPointChangeDetails,
  DrawerSnapPointChangeDetails as DrawerRootSnapPointChangeEventDetails,
  DrawerSnapPointChangeReason,
  DrawerSnapPointChangeReason as DrawerRootSnapPointChangeEventReason,
  DrawerSwipeDirection,
  DrawerVirtualKeyboardProviderProps,
  DrawerVirtualKeyboardProviderState,
} from './context'
