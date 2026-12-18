import { PopupHandleBase, withHandleContext } from '../../internal/floating'
import TooltipTrigger from './TooltipTrigger.vue'
import { TooltipRootContextKey } from './context'

export { default as Provider } from './TooltipProvider.vue'
export { default as Root } from './TooltipRoot.vue'
export const Trigger: typeof TooltipTrigger = withHandleContext(
  TooltipTrigger,
  TooltipRootContextKey,
)
/**
 * Controls a Tooltip imperatively and connects a `Tooltip.Root` with detached `Tooltip.Trigger` parts.
 * Calls made while no `Root` using the handle is mounted are ignored.
 */
export class TooltipHandle<Payload = unknown> extends PopupHandleBase<Payload> {
  constructor() {
    super('Tooltip')
  }
}
export { TooltipHandle as Handle }
/** Creates a handle connecting a `Tooltip.Root` with detached `Tooltip.Trigger` parts. */
export const createHandle = <Payload = unknown>(): TooltipHandle<Payload> =>
  new TooltipHandle<Payload>()
export { default as Portal } from './TooltipPortal.vue'
export { default as Positioner } from './TooltipPositioner.vue'
export { default as Popup } from './TooltipPopup.vue'
export { default as Arrow } from './TooltipArrow.vue'
export { default as Viewport } from './TooltipViewport.vue'
export type { TooltipViewportProps, TooltipViewportState } from './TooltipViewport.vue'
export type { TooltipProviderProps, TooltipProviderState } from './TooltipProvider.vue'
export type { TooltipRootProps, TooltipRootState, TooltipRootActions } from './TooltipRoot.vue'
export type { TooltipTriggerProps, TooltipTriggerState } from './TooltipTrigger.vue'
export type { TooltipPortalProps, TooltipPortalState } from './TooltipPortal.vue'
export type { TooltipPositionerProps, TooltipPositionerState } from './TooltipPositioner.vue'
export type { TooltipPopupProps, TooltipPopupState } from './TooltipPopup.vue'
export type { TooltipArrowProps, TooltipArrowState } from './TooltipArrow.vue'
export type {
  TooltipInstantType,
  TooltipOpenChangeDetails,
  TooltipOpenChangeReason,
  TooltipOpenChangeDetails as TooltipRootChangeEventDetails,
  TooltipOpenChangeReason as TooltipRootChangeEventReason,
  TrackCursorAxis,
} from './context'
export {
  TooltipTriggerDataAttributes,
  TooltipPositionerDataAttributes,
  TooltipPositionerCssVariables,
  TooltipPopupDataAttributes,
  TooltipArrowDataAttributes,
  TooltipViewportDataAttributes,
  TooltipViewportCssVariables,
} from './dataAttributes'
