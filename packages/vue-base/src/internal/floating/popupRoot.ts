import { isRef, onScopeDispose, toRaw, watch, type Ref } from 'vue'
import { createChangeDetails, type ChangeDetails } from '../../utils/changeEventDetails'

/** Base UI `Root.Actions`. */
export interface PopupRootActions {
  /** Ends a close held by `preventUnmountOnClose()`, after an external exit animation. */
  unmount: () => void
  close: () => void
}

/** Base UI's `actionsRef`: a ref object, or a callback for templates (where refs are unwrapped). */
export type PopupActionsRef =
  Ref<PopupRootActions | null> | ((actions: PopupRootActions | null) => void)

/** Base UI popup `onOpenChange` details. */
export interface PopupChangeDetails<R extends string = string> extends Omit<
  ChangeDetails<R, Event | undefined>,
  'trigger'
> {
  /** The trigger of the change. A close without one reports the trigger the popup is open from. */
  trigger: HTMLElement | undefined
  /** Keeps the popup mounted after it closes until the `unmount` action is called. */
  preventUnmountOnClose: () => void
}

/**
 * Builds and emits cancelable open-change details. `request` returns `null` when the listener
 * called `details.cancel()`, otherwise the details; `preventUnmount()` feeds `useTransitionStatus`.
 */
export function usePopupOpenChange<R extends string>(options: {
  anchorTrigger: () => HTMLElement | null
  emit: (open: boolean, details: PopupChangeDetails<R>) => void
}) {
  let preventUnmount = false

  function request(
    next: boolean,
    reason: R,
    event: Event | undefined,
    trigger: HTMLElement | undefined,
  ): PopupChangeDetails<R> | null {
    const anchor = options.anchorTrigger()
    const details = createChangeDetails(reason, event, {
      preventUnmountOnClose: () => {
        if (!next) preventUnmount = true
      },
    }) as unknown as PopupChangeDetails<R>
    details.trigger = trigger ?? (!next && anchor?.isConnected ? anchor : undefined)
    options.emit(next, details)
    if (details.isCanceled) return null
    if (next) preventUnmount = false
    return details
  }

  return { request, preventUnmount: () => preventUnmount }
}

/** Publishes a Root's actions through its `actionsRef` prop while mounted. */
export function usePopupActionsRef(
  actionsRef: () => PopupActionsRef | undefined,
  actions: PopupRootActions,
) {
  const assign = (target: PopupActionsRef | undefined, value: PopupRootActions | null) => {
    if (!target) return
    if (isRef(target)) {
      if (value || toRaw(target.value) === actions) target.value = value
    } else target(value)
  }
  watch(
    actionsRef,
    (target, previous) => {
      if (previous !== target) assign(previous, null)
      assign(target, actions)
    },
    { immediate: true },
  )
  onScopeDispose(() => assign(actionsRef(), null))
}
