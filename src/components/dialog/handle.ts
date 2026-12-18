import { createDialogStore, type DialogStore } from './context'

/**
 * Controls a dialog imperatively and connects a `Root` with detached triggers. Calls made while
 * no `Root` using the handle is mounted are ignored.
 */
export class DialogHandle<Payload = unknown> {
  /** @internal */
  readonly store: DialogStore = createDialogStore()
  /** @internal Type marker for the payload passed by triggers. */
  declare readonly __payload?: Payload

  /** Opens the dialog, making the trigger with this id the active one (`null`: no trigger). */
  open(triggerId: string | null) {
    this.store.root.value?.setOpen(true, { reason: 'imperative-action', triggerId })
  }

  /** Opens the dialog with a payload, without associating it with any trigger. */
  openWithPayload(payload: Payload) {
    this.store.root.value?.setOpen(true, {
      reason: 'imperative-action',
      triggerId: null,
      payload: { value: payload },
    })
  }

  close() {
    this.store.root.value?.setOpen(false, { reason: 'imperative-action' })
  }

  /** Whether the dialog is open. `false` while no `Root` is attached. */
  get isOpen() {
    return !!this.store.root.value?.open.value
  }
}

/** Connects a `Root` with detached triggers and opens or closes it imperatively. */
export function createHandle<Payload = unknown>(): DialogHandle<Payload> {
  return new DialogHandle<Payload>()
}
