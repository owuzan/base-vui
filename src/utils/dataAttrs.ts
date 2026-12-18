export type DataAttrValue = boolean | string | number | null | undefined

/** Boolean data attributes render as `""` when true and are omitted when false. */
export function dataAttr(value: boolean | null | undefined): '' | undefined {
  return value ? '' : undefined
}

/** Maps `{ open: true, side: 'top' }` to `data-*` attributes; false and nullish are omitted. */
export function dataAttrs(
  state: Record<string, DataAttrValue>,
): Record<string, string | undefined> {
  const result: Record<string, string | undefined> = {}
  for (const key in state) {
    const value = state[key]
    const name = `data-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`
    if (value === true) result[name] = ''
    else if (value === false || value == null) result[name] = undefined
    else result[name] = String(value)
  }
  return result
}

/** `{ open, closed }` state for `dataAttrs`, shared by every part that reflects an open state. */
export function openState(open: boolean): { open: boolean; closed: boolean } {
  return { open, closed: !open }
}
