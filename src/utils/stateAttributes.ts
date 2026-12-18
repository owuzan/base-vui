export type StateAttributesMapping<State> = {
  [K in keyof State]?: (value: State[K]) => Record<string, string> | null
}

/**
 * Base UI's state to data attribute conversion: `true` renders `data-<key>=""`, other truthy values
 * render their string, falsy values are omitted. Keys are lowercased (`isActive` -> `data-isactive`)
 * unless `mapping` provides the attributes.
 */
export function getStateAttributesProps<State extends object>(
  state: State,
  mapping?: StateAttributesMapping<State>,
): Record<string, string> {
  const result: Record<string, string> = {}
  for (const key in state) {
    const value = state[key]
    const map = mapping?.[key]
    if (map) {
      Object.assign(result, map(value))
    } else if (value === true) {
      result[`data-${key.toLowerCase()}`] = ''
    } else if (value) {
      result[`data-${key.toLowerCase()}`] = String(value)
    }
  }
  return result
}
