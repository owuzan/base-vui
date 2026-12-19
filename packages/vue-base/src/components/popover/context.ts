import { inject, onBeforeUnmount, onMounted, provide, type InjectionKey } from 'vue'
import type { ComputedRef, Ref, ShallowRef } from 'vue'
import { createContext } from '../../internal/context'
import type {
  FloatingPositionerContext,
  PopupChangeDetails,
  PopupStore,
} from '../../internal/floating'
import type { useHoverInteraction } from '../../internal/hover'
import type { LayerApi } from '../../internal/layer'
import type { TransitionStatus } from '../../internal/transition'

export type PopoverOpenChangeReason =
  | 'trigger-press'
  | 'trigger-hover'
  | 'trigger-focus'
  | 'outside-press'
  | 'escape-key'
  | 'close-press'
  | 'focus-out'
  | 'imperative-action'
  | 'none'

/** Base UI `Popover.Root.ChangeEventDetails`: cancelable, with the trigger of the change. */
export type PopoverOpenChangeDetails = PopupChangeDetails<PopoverOpenChangeReason>

export type PopoverInstantType = 'click' | 'dismiss' | 'focus' | 'trigger-change' | undefined

export interface PopoverRootContext {
  store: PopupStore
  open: Ref<boolean>
  setOpen: (
    open: boolean,
    reason: PopoverOpenChangeReason,
    event?: Event,
    trigger?: HTMLElement,
  ) => void
  mounted: Ref<boolean>
  transitionAttrs: ComputedRef<Record<string, string | undefined>>
  transitionStatus: Ref<TransitionStatus>
  openReason: Ref<PopoverOpenChangeReason | null>
  instant: Ref<PopoverInstantType>
  /** `modal` once the popup was not opened by hover. */
  modal: ComputedRef<boolean | 'trap-focus'>
  anchorTrigger: ComputedRef<HTMLElement | null>
  registerTrigger: (el: HTMLElement) => () => void
  popupEl: ShallowRef<HTMLElement | null>
  positionerEl: ShallowRef<HTMLElement | null>
  popupId: Ref<string>
  titleId: Ref<string | undefined>
  descriptionId: Ref<string | undefined>
  /** Number of `Popover.Close` parts inside the popup; a modal popover traps focus only with one. */
  closePartCount: Ref<number>
  /** Whether a hover-opened popover was opened too recently for a click to close it. */
  isStickyOpen: () => boolean
  layer: LayerApi
  hover: ReturnType<typeof useHoverInteraction>
}

export type PopoverPositionerContext = FloatingPositionerContext

const RootContext = createContext<PopoverRootContext>('Popover')
export const providePopoverRootContext = RootContext.provide
export const usePopoverRootContext = RootContext.use
export const PopoverRootContextKey = RootContext.key

const PositionerContext = createContext<PopoverPositionerContext>('Popover', 'Positioner')
export const providePopoverPositionerContext = PositionerContext.provide
export const usePopoverPositionerContext = PositionerContext.use
export const useOptionalPopoverPositionerContext = PositionerContext.useOptional

const ClosePartKey: InjectionKey<Ref<number>> = Symbol('base-vui:popover-close-part')

/** Called by the Popup: only `Popover.Close` parts rendered inside it count. */
export function providePopoverClosePart(count: Ref<number>) {
  provide(ClosePartKey, count)
}

export function usePopoverClosePart() {
  const count = inject(ClosePartKey, null)
  if (!count) return
  onMounted(() => count.value++)
  onBeforeUnmount(() => count.value--)
}
