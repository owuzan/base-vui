import type { CSSProperties } from 'vue'

/** Hides an element visually while keeping it in the accessibility tree. */
export const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  margin: '-1px',
  padding: '0',
  border: '0',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
} as const satisfies CSSProperties

/** `visuallyHidden` for hidden native inputs that must never receive pointer events. */
export const visuallyHiddenInput = {
  ...visuallyHidden,
  pointerEvents: 'none',
} as const satisfies CSSProperties

/** Zero-size hidden input for controls without a `name`; grown to 1px on `invalid` by `onHiddenInputInvalid`. */
export const visuallyHiddenInputPinned = {
  ...visuallyHidden,
  position: 'fixed',
  top: '0',
  left: '0',
  margin: '0',
  width: '0',
  height: '0',
} as const satisfies CSSProperties

/** Chrome shows no native validation message for a zero-size input, so grow it before it does. */
export function onHiddenInputInvalid(event: Event) {
  const { style } = event.currentTarget as HTMLElement
  style.width = '1px'
  style.height = '1px'
}
