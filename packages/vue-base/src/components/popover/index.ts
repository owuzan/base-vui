import { PopupHandleBase, withHandleContext } from '../../internal/floating'
import PopoverTrigger from './PopoverTrigger.vue'
import { PopoverRootContextKey } from './context'

export { default as Root } from './PopoverRoot.vue'
export const Trigger: typeof PopoverTrigger = withHandleContext(
  PopoverTrigger,
  PopoverRootContextKey,
)
/**
 * Controls a Popover imperatively and connects a `Popover.Root` with detached `Popover.Trigger` parts.
 * Calls made while no `Root` using the handle is mounted are ignored.
 */
export class PopoverHandle<Payload = unknown> extends PopupHandleBase<Payload> {
  constructor() {
    super('Popover')
  }
}
export { PopoverHandle as Handle }
/** Creates a handle connecting a `Popover.Root` with detached `Popover.Trigger` parts. */
export const createHandle = <Payload = unknown>(): PopoverHandle<Payload> =>
  new PopoverHandle<Payload>()
export { default as Portal } from './PopoverPortal.vue'
export { default as Backdrop } from './PopoverBackdrop.vue'
export { default as Positioner } from './PopoverPositioner.vue'
export { default as Popup } from './PopoverPopup.vue'
export { default as Arrow } from './PopoverArrow.vue'
export { default as Title } from './PopoverTitle.vue'
export { default as Description } from './PopoverDescription.vue'
export { default as Close } from './PopoverClose.vue'
export { default as Viewport } from './PopoverViewport.vue'
export type { PopoverRootProps, PopoverRootState, PopoverRootActions } from './PopoverRoot.vue'
export type { PopoverTriggerProps, PopoverTriggerState } from './PopoverTrigger.vue'
export type { PopoverPortalProps, PopoverPortalState } from './PopoverPortal.vue'
export type { PopoverBackdropProps, PopoverBackdropState } from './PopoverBackdrop.vue'
export type { PopoverPositionerProps, PopoverPositionerState } from './PopoverPositioner.vue'
export type { PopoverPopupProps, PopoverPopupState } from './PopoverPopup.vue'
export type { PopoverArrowProps, PopoverArrowState } from './PopoverArrow.vue'
export type { PopoverTitleProps, PopoverTitleState } from './PopoverTitle.vue'
export type { PopoverDescriptionProps, PopoverDescriptionState } from './PopoverDescription.vue'
export type { PopoverCloseProps, PopoverCloseState } from './PopoverClose.vue'
export type { PopoverViewportProps, PopoverViewportState } from './PopoverViewport.vue'
export type {
  PopoverInstantType,
  PopoverOpenChangeDetails,
  PopoverOpenChangeReason,
  PopoverOpenChangeDetails as PopoverRootChangeEventDetails,
  PopoverOpenChangeReason as PopoverRootChangeEventReason,
} from './context'
export {
  PopoverTriggerDataAttributes,
  PopoverBackdropDataAttributes,
  PopoverPositionerDataAttributes,
  PopoverPositionerCssVariables,
  PopoverPopupDataAttributes,
  PopoverPopupCssVariables,
  PopoverArrowDataAttributes,
  PopoverViewportDataAttributes,
  PopoverViewportCssVariables,
} from './dataAttributes'
