import { watch, type Ref } from 'vue'
import { useCSPContext } from './context'

/** Injects `<style id={id}>` into the element's document once it mounts, honoring `CSPProvider`. */
export function useStyleElement(
  id: string,
  css: string,
  element: Ref<HTMLElement | null | undefined>,
) {
  const csp = useCSPContext()
  watch(
    element,
    (el) => {
      const doc = el?.ownerDocument
      if (!doc || csp.disableStyleElements() || doc.getElementById(id)) return
      const style = doc.createElement('style')
      style.id = id
      const nonce = csp.nonce()
      if (nonce) style.nonce = nonce
      style.textContent = css
      doc.head.appendChild(style)
    },
    { immediate: true, flush: 'post' },
  )
}
