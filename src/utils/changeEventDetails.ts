export interface ChangeDetails<R extends string = string, E extends Event | undefined = Event> {
  reason: R
  event: E
  trigger: Element | undefined
  /** Stops the component from applying the change. */
  cancel: () => void
  allowPropagation: () => void
  readonly isCanceled: boolean
  readonly isPropagationAllowed: boolean
}

/** Base UI's cancelable change event details plus component specific `extra` fields. */
export function createChangeDetails<
  R extends string,
  E extends Event | undefined = Event,
  X extends object = object,
>(reason: R, event: E, extra?: X, trigger?: Element): ChangeDetails<R, E> & X {
  let canceled = false
  let propagationAllowed = false
  const details = {
    reason,
    event,
    trigger: trigger ?? (event?.currentTarget instanceof Element ? event.currentTarget : undefined),
    cancel: () => {
      canceled = true
    },
    allowPropagation: () => {
      propagationAllowed = true
    },
    get isCanceled() {
      return canceled
    },
    get isPropagationAllowed() {
      return propagationAllowed
    },
  }
  return Object.assign(details, extra) as ChangeDetails<R, E> & X
}
