/** `instanceof HTMLElement` that also accepts elements from other windows (iframes). */
export function isHTMLElement(value: unknown): value is HTMLElement {
  if (value instanceof HTMLElement) return true
  const win = (value as Node | null)?.ownerDocument?.defaultView
  return !!win && value instanceof win.HTMLElement
}

/** The innermost event target, including targets inside open shadow roots. */
export function getEventTarget(event: Event): EventTarget | null {
  const path = event.composedPath?.()
  return path && path.length > 0 ? path[0]! : event.target
}

/** `contains` that crosses shadow root boundaries. */
export function containsComposed(
  parent: Element | null | undefined,
  child: Node | null | undefined,
): boolean {
  if (!parent) return false
  for (let node: Node | null = child ?? null; node;) {
    if (parent === node || parent.contains(node)) return true
    const rootNode = node.getRootNode()
    node = rootNode instanceof ShadowRoot ? rootNode.host : null
  }
  return false
}

/** `closest` that continues through shadow hosts. */
export function closestComposed(element: Element | null, selector: string): Element | null {
  for (let node: Element | null = element; node;) {
    const match = node.closest(selector)
    if (match) return match
    const rootNode = node.getRootNode()
    node = rootNode instanceof ShadowRoot ? rootNode.host : null
  }
  return null
}

/** The flat-tree parent: the assigned slot, the parent node or the shadow host. */
export function getParentNode(node: Node): Node | null {
  if (node.nodeName.toLowerCase() === 'html') return null
  const result =
    (node as Element).assignedSlot ??
    node.parentNode ??
    (node instanceof ShadowRoot ? node.host : null)
  return result instanceof ShadowRoot ? result.host : result
}

/** The topmost element at a viewport point of a document or shadow root. */
export function getElementAtPoint(root: Node, x: number, y: number): Element | null {
  const fromPoint = (root as Partial<Pick<Document, 'elementFromPoint'>>).elementFromPoint
  return typeof fromPoint === 'function' ? fromPoint.call(root, x, y) : null
}

export type ScrollAxis = 'x' | 'y'

export interface ScrollableOptions {
  axis?: ScrollAxis
  /** Count a container that allows overflow but does not overflow yet. */
  allowOverflowIntent?: boolean
}

export function isScrollable(
  element: HTMLElement,
  { axis = 'y', allowOverflowIntent = false }: ScrollableOptions = {},
): boolean {
  const styles = getComputedStyle(element)
  const overflow = axis === 'y' ? styles.overflowY : styles.overflowX
  if (overflow !== 'auto' && overflow !== 'scroll') return false
  const client = axis === 'y' ? element.clientHeight : element.clientWidth
  const scroll = axis === 'y' ? element.scrollHeight : element.scrollWidth
  return allowOverflowIntent ? client > 0 : scroll > client
}

/** The nearest scrollable flat-tree ancestor of `start` (inclusive) up to and including `root`. */
export function findScrollableTouchTarget(
  start: Node | null,
  root: HTMLElement,
  options?: ScrollableOptions,
): HTMLElement | null {
  for (let node = start; node instanceof Element && node !== root; node = getParentNode(node)) {
    if (/^(html|body)$/i.test(node.nodeName)) break
    if (isHTMLElement(node) && isScrollable(node, options)) return node
  }
  return isScrollable(root, options) ? root : null
}
