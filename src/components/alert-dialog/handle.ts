import { DialogHandle } from '../dialog/handle'

/** Controls an alert dialog imperatively and connects a `Root` with detached triggers. */
export class AlertDialogHandle<Payload = unknown> extends DialogHandle<Payload> {
  declare private readonly __alertDialogBrand: never
}

/** Connects a `Root` with detached triggers and opens or closes it imperatively. */
export function createHandle<Payload = unknown>(): AlertDialogHandle<Payload> {
  return new AlertDialogHandle<Payload>()
}
