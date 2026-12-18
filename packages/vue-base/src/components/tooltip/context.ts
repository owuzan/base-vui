import type { ComputedRef, Ref, ShallowRef } from 'vue'
import { createContext } from '../../internal/context'
import type {
  FloatingPositionerContext,
  PopupChangeDetails,
  PositionerAnchor,
  PopupStore,
} from '../../internal/floating'
import type { useHoverInteraction } from '../../internal/hover'
import type { LayerApi } from '../../internal/layer'
import type { TransitionStatus } from '../../internal/transition'

export type TooltipOpenChangeReason =
  | 'trigger-hover'
  | 'trigger-focus'
  | 'trigger-press'
  | 'outside-press'
  | 'escape-key'
  | 'disabled'
  | 'imperative-action'
  | 'none'

/** Base UI `Tooltip.Root.ChangeEventDetails`: cancelable, with the trigger of the change. */
export type TooltipOpenChangeDetails = PopupChangeDetails<TooltipOpenChangeReason>

export type TooltipInstantType = 'delay' | 'focus' | 'dismiss'
export type TrackCursorAxis = 'none' | 'x' | 'y' | 'both'

export interface TooltipGroupMember {
  close: () => void
}

export interface TooltipProviderContext {
  delay: () => number | undefined
  closeDelay: () => number | undefined
  /** Whether a tooltip opening now should skip its delay (another one is or was just open). */
  isInstantPhase: (member: TooltipGroupMember) => boolean
  onOpen: (member: TooltipGroupMember) => void
  onClose: (member: TooltipGroupMember) => void
}

export interface TooltipRootContext {
  store: PopupStore
  open: Ref<boolean>
  setOpen: (
    open: boolean,
    reason: TooltipOpenChangeReason,
    event?: Event,
    trigger?: HTMLElement,
  ) => void
  disabled: () => boolean
  /** Reason of the last open state change. */
  openReason: Ref<TooltipOpenChangeReason | null>
  mounted: Ref<boolean>
  transitionAttrs: ComputedRef<Record<string, string | undefined>>
  transitionStatus: Ref<TransitionStatus>
  instant: Ref<TooltipInstantType | undefined>
  anchorTrigger: ComputedRef<HTMLElement | null>
  /** Cursor-following anchor when `trackCursorAxis` is set. */
  cursorAnchor: ComputedRef<PositionerAnchor>
  trackCursorAxis: () => TrackCursorAxis
  setCursor: (x: number, y: number) => void
  registerTrigger: (el: HTMLElement) => () => void
  popupEl: ShallowRef<HTMLElement | null>
  positionerEl: ShallowRef<HTMLElement | null>
  popupId: Ref<string>
  provider: TooltipProviderContext | null
  member: TooltipGroupMember
  layer: LayerApi
  hover: ReturnType<typeof useHoverInteraction>
}

export type TooltipPositionerContext = FloatingPositionerContext

const ProviderContext = createContext<TooltipProviderContext>('Tooltip', 'Provider')
export const provideTooltipProviderContext = ProviderContext.provide
export const useTooltipProviderContext = ProviderContext.useOptional

const RootContext = createContext<TooltipRootContext>('Tooltip')
export const provideTooltipRootContext = RootContext.provide
export const useTooltipRootContext = RootContext.use
export const TooltipRootContextKey = RootContext.key

const PositionerContext = createContext<TooltipPositionerContext>('Tooltip', 'Positioner')
export const provideTooltipPositionerContext = PositionerContext.provide
export const useTooltipPositionerContext = PositionerContext.use
export const useOptionalTooltipPositionerContext = PositionerContext.useOptional
