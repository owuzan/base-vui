import type { ComputedRef, Ref, ShallowRef } from 'vue'
import { createContext } from '../../internal/context'
import type {
  FloatingPositionerContext,
  PopupChangeDetails,
  PopupStore,
  PositionerAnchor,
} from '../../internal/floating'
import type { useHoverInteraction } from '../../internal/hover'

import type { TransitionStatus } from '../../internal/transition'

export type PreviewCardOpenChangeReason =
  | 'trigger-hover'
  | 'trigger-focus'
  | 'trigger-press'
  | 'outside-press'
  | 'escape-key'
  | 'imperative-action'
  | 'none'

/** Base UI `PreviewCard.Root.ChangeEventDetails`: cancelable, with the trigger of the change. */
export type PreviewCardOpenChangeDetails = PopupChangeDetails<PreviewCardOpenChangeReason>

export type PreviewCardInstantType = 'dismiss' | 'focus' | undefined

export interface PreviewCardRootContext {
  store: PopupStore
  open: Ref<boolean>
  setOpen: (
    open: boolean,
    reason: PreviewCardOpenChangeReason,
    event?: Event,
    trigger?: HTMLElement,
  ) => void
  mounted: Ref<boolean>
  transitionAttrs: ComputedRef<Record<string, string | undefined>>
  transitionStatus: Ref<TransitionStatus>
  instant: Ref<PreviewCardInstantType>
  anchorTrigger: ComputedRef<HTMLElement | null>
  /** Positioning anchor: the hovered line of a wrapped link, else the active trigger. */
  anchor: ComputedRef<PositionerAnchor>
  registerTrigger: (el: HTMLElement) => () => void
  popupEl: ShallowRef<HTMLElement | null>
  positionerEl: ShallowRef<HTMLElement | null>
  hover: ReturnType<typeof useHoverInteraction>
}

export type PreviewCardPositionerContext = FloatingPositionerContext

const RootContext = createContext<PreviewCardRootContext>('PreviewCard')
export const providePreviewCardRootContext = RootContext.provide
export const usePreviewCardRootContext = RootContext.use
export const PreviewCardRootContextKey = RootContext.key

const PositionerContext = createContext<PreviewCardPositionerContext>('PreviewCard', 'Positioner')
export const providePreviewCardPositionerContext = PositionerContext.provide
export const usePreviewCardPositionerContext = PositionerContext.use
export const useOptionalPreviewCardPositionerContext = PositionerContext.useOptional
