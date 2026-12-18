import { DialogHandle } from '../dialog/handle'

/** Controls a drawer imperatively and connects a `Root` with detached triggers. */
export class DrawerHandle<Payload = unknown> extends DialogHandle<Payload> {
  declare private readonly __drawerBrand: never
}

/** Connects a `Root` with detached triggers and opens or closes it imperatively. */
export function createHandle<Payload = unknown>(): DrawerHandle<Payload> {
  return new DrawerHandle<Payload>()
}
