import { inject, type InjectionKey } from 'vue'

export interface CSPContext {
  nonce: () => string | undefined
  disableStyleElements: () => boolean
}

export const CSPContextKey: InjectionKey<CSPContext> = Symbol('base-vui:CSPProvider')

/** CSP settings of the nearest `CSPProvider`, or the defaults outside one. */
export function useCSPContext(): CSPContext {
  return inject(CSPContextKey, { nonce: () => undefined, disableStyleElements: () => false })
}
