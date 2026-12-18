import type { Ref } from 'vue'
import { useStyleElement } from './styleElement'

export const DISABLE_SCROLLBAR_CLASS = 'base-ui-disable-scrollbar'
const STYLE_SHEET = `.${DISABLE_SCROLLBAR_CLASS}{scrollbar-width:none}.${DISABLE_SCROLLBAR_CLASS}::-webkit-scrollbar{display:none}`

/** Injects Base UI's `base-ui-disable-scrollbar` stylesheet once `element` mounts, honoring `CSPProvider`. */
export function useDisableScrollbarStyle(element: Ref<HTMLElement | null | undefined>) {
  useStyleElement(DISABLE_SCROLLBAR_CLASS, STYLE_SHEET, element)
}
