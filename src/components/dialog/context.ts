import { shallowReactive, shallowRef, type ComputedRef, type Ref, type ShallowRef } from 'vue'
import type { FocusTarget, LayerApi, TransitionStatus } from '../../internal'
import { createChangeDetails, type ChangeDetails } from '../../utils'
import { createContext } from '../../internal/context'

export type DialogModal = boolean | 'trap-focus'

export type DialogOpenChangeReason =
  | 'trigger-press'
  | 'outside-press'
  | 'escape-key'
  | 'close-press'
  | 'focus-out'
  | 'imperative-action'
  | 'none'

export interface DialogOpenChangeDetails extends Omit<
  ChangeDetails<DialogOpenChangeReason, Event | undefined>,
  'trigger'
> {
  /** The trigger that caused the change, or the one the dialog was opened from. */
  trigger: Element | undefined
  /** Keeps the popup mounted after closing until the Root's `unmount()` action is called. */
  preventUnmountOnClose: () => void
}

export interface DialogRootActions {
  /** Ends a closing phase held with `preventUnmountOnClose()`. */
  unmount: () => void
  close: () => void
}

export function createOpenChangeDetails(
  reason: DialogOpenChangeReason,
  event: Event | undefined,
  trigger: HTMLElement | undefined,
  preventUnmountOnClose: () => void,
): DialogOpenChangeDetails {
  return createChangeDetails(reason, event, { trigger, preventUnmountOnClose })
}

export interface DialogOpenChange {
  reason: DialogOpenChangeReason
  event?: Event
  /** Id of the trigger that becomes active when the change is applied. */
  triggerId?: string | null
  /** Payload set by `handle.openWithPayload()`. */
  payload?: { value: unknown }
  /** The change cannot be canceled by `openChange` handlers. */
  uncancelable?: boolean
}

export interface DialogTriggerEntry {
  element: () => HTMLElement | null
  payload: () => unknown
}

export interface DialogRootContext {
  open: Readonly<Ref<boolean>>
  mounted: Ref<boolean>
  transitionAttrs: ComputedRef<Record<string, string | undefined>>
  transitionStatus: Readonly<Ref<TransitionStatus>>
  modal: ComputedRef<DialogModal>
  role: 'dialog' | 'alertdialog'
  layer: LayerApi
  /** Whether this dialog is rendered inside another dialog. */
  nested: ComputedRef<boolean>
  /** Number of open dialogs nested inside this one (recursively). */
  nestedOpenDialogCount: ComputedRef<number>
  popupId: ComputedRef<string>
  /** `id` prop of the Popup, which overrides the generated `popupId`. */
  popupIdProp: Ref<string | undefined>
  titleId: Ref<string | undefined>
  descriptionId: Ref<string | undefined>
  popupElement: ShallowRef<HTMLElement | null>
  initialFocus: ShallowRef<() => FocusTarget>
  finalFocus: ShallowRef<() => FocusTarget>
  activeTriggerId: Ref<string | null>
  /** The active trigger, or the only registered one when opened without a trigger id. */
  resolvedTriggerId: ComputedRef<string | null>
  payload: ComputedRef<unknown>
  store: DialogStore
  /** Turned off while a `Drawer.SwipeArea` gesture would otherwise count as an outside press. */
  outsidePressEnabled: Ref<boolean>
  /** Returns whether the change was applied (not canceled). */
  setOpen: (open: boolean, change: DialogOpenChange) => boolean
}

/** Shared between a Root and its triggers, which may live outside it (detached triggers). */
export interface DialogStore {
  triggers: Map<string, DialogTriggerEntry>
  root: ShallowRef<DialogRootContext | null>
}

export function createDialogStore(): DialogStore {
  return { triggers: shallowReactive(new Map()), root: shallowRef(null) }
}

const RootContext = createContext<DialogRootContext>('Dialog')
export const provideDialogRootContext = RootContext.provide
export const useDialogRootContext = RootContext.use
export const useOptionalDialogRootContext = RootContext.useOptional
