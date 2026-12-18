import { PopupHandleBase, withHandleContext } from '../../internal/floating'
import PreviewCardTrigger from './PreviewCardTrigger.vue'
import { PreviewCardRootContextKey } from './context'

export { default as Root } from './PreviewCardRoot.vue'
export const Trigger: typeof PreviewCardTrigger = withHandleContext(
  PreviewCardTrigger,
  PreviewCardRootContextKey,
)
/**
 * Controls a PreviewCard imperatively and connects a `PreviewCard.Root` with detached `PreviewCard.Trigger` parts.
 * Calls made while no `Root` using the handle is mounted are ignored.
 */
export class PreviewCardHandle<Payload = unknown> extends PopupHandleBase<Payload> {
  constructor() {
    super('PreviewCard')
  }
}
export { PreviewCardHandle as Handle }
/** Creates a handle connecting a `PreviewCard.Root` with detached `PreviewCard.Trigger` parts. */
export const createHandle = <Payload = unknown>(): PreviewCardHandle<Payload> =>
  new PreviewCardHandle<Payload>()
export { default as Portal } from './PreviewCardPortal.vue'
export { default as Backdrop } from './PreviewCardBackdrop.vue'
export { default as Positioner } from './PreviewCardPositioner.vue'
export { default as Popup } from './PreviewCardPopup.vue'
export { default as Arrow } from './PreviewCardArrow.vue'
export { default as Viewport } from './PreviewCardViewport.vue'
export type { PreviewCardViewportProps, PreviewCardViewportState } from './PreviewCardViewport.vue'
export type {
  PreviewCardRootProps,
  PreviewCardRootState,
  PreviewCardRootActions,
} from './PreviewCardRoot.vue'
export type { PreviewCardTriggerProps, PreviewCardTriggerState } from './PreviewCardTrigger.vue'
export type { PreviewCardPortalProps, PreviewCardPortalState } from './PreviewCardPortal.vue'
export type { PreviewCardBackdropProps, PreviewCardBackdropState } from './PreviewCardBackdrop.vue'
export type {
  PreviewCardPositionerProps,
  PreviewCardPositionerState,
} from './PreviewCardPositioner.vue'
export type { PreviewCardPopupProps, PreviewCardPopupState } from './PreviewCardPopup.vue'
export type { PreviewCardArrowProps, PreviewCardArrowState } from './PreviewCardArrow.vue'
export type {
  PreviewCardInstantType,
  PreviewCardOpenChangeDetails,
  PreviewCardOpenChangeReason,
  PreviewCardOpenChangeDetails as PreviewCardRootChangeEventDetails,
  PreviewCardOpenChangeReason as PreviewCardRootChangeEventReason,
} from './context'
export {
  PreviewCardTriggerDataAttributes,
  PreviewCardBackdropDataAttributes,
  PreviewCardPositionerDataAttributes,
  PreviewCardPositionerCssVariables,
  PreviewCardPopupDataAttributes,
  PreviewCardArrowDataAttributes,
  PreviewCardViewportDataAttributes,
  PreviewCardViewportCssVariables,
} from './dataAttributes'
