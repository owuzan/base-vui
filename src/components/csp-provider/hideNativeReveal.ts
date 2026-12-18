import type { Ref } from 'vue'
import { useStyleElement } from './styleElement'

export const HIDE_NATIVE_REVEAL_CLASS = 'base-ui-hide-native-reveal'
const STYLE_SHEET = `.${HIDE_NATIVE_REVEAL_CLASS}::-ms-reveal{display:none}`

/** Injects Base UI's stylesheet hiding Edge's native password reveal button, honoring `CSPProvider`. */
export function useHideNativeRevealStyle(element: Ref<HTMLElement | null | undefined>) {
  useStyleElement(HIDE_NATIVE_REVEAL_CLASS, STYLE_SHEET, element)
}
