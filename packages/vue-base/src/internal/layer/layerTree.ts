import { shallowReactive } from 'vue'
import { getEventTarget } from '../../utils/composedDom'
import { isExemptTarget } from './exempt'

export type LayerDismissReason = 'outside-press' | 'escape-key'

export interface LayerNode {
  readonly id: number
  readonly kind: string | undefined
  readonly parent: LayerNode | null
  readonly children: Set<LayerNode>
  isOpen: () => boolean
  isModal: () => boolean
  getElements: () => HTMLElement[]
  getTriggers: () => HTMLElement[]
  /** Outside elements that stay interactive while this layer is modal (Base UI's backdrop cutout). */
  getCutout: () => HTMLElement[]
  dismissesOnOutsidePress: () => boolean
  dismissesOnEscape: () => boolean
  dismiss: (reason: LayerDismissReason, event: Event) => void
}

/** Open layers, in the order they were opened (last = topmost). */
export const openLayers = shallowReactive<LayerNode[]>([])

export function pushOpenLayer(node: LayerNode) {
  if (!openLayers.includes(node)) openLayers.push(node)
}

export function removeOpenLayer(node: LayerNode) {
  const index = openLayers.indexOf(node)
  if (index !== -1) openLayers.splice(index, 1)
}

export function getTopmostLayer(): LayerNode | undefined {
  return openLayers[openLayers.length - 1]
}

export function layerContains(
  node: LayerNode,
  target: Node | null | undefined,
  options: { triggers?: boolean } = {},
): boolean {
  if (!target) return false
  const own = options.triggers ? [...node.getElements(), ...node.getTriggers()] : node.getElements()
  if (own.some((el) => el === target || el.contains(target))) return true
  for (const child of node.children) if (layerContains(child, target)) return true
  return false
}

export function getSubtreeElements(node: LayerNode): HTMLElement[] {
  const result = [...node.getElements()]
  for (const child of node.children) result.push(...getSubtreeElements(child))
  return result
}

export function isDescendantLayer(node: LayerNode, ancestor: LayerNode) {
  for (let current = node.parent; current; current = current.parent) {
    if (current === ancestor) return true
  }
  return false
}

/**
 * Whether an open modal layer covers `target`. Layers opened after the topmost modal stay
 * interactive, like Base UI's internal backdrop right beneath the modal popup.
 */
export function isPointerBlocked(target: Node | null | undefined): boolean {
  if (!target || !target.isConnected || isExemptTarget(target)) return false
  let modalIndex = -1
  for (let i = openLayers.length - 1; i >= 0; i--) {
    if (openLayers[i].isModal()) {
      modalIndex = i
      break
    }
  }
  if (modalIndex === -1) return false
  for (let i = modalIndex; i < openLayers.length; i++) {
    const layer = openLayers[i]
    if (layerContains(layer, target, { triggers: true })) return false
    if (layer.getCutout().some((el) => el.contains(target))) return false
  }
  return true
}

// Set when a press starts on blocked content, so the rest of the gesture (mouseup, click...)
// stays blocked even if that press dismissed the modal layer.
let blockedGesture = false
let gestureResetTimer: ReturnType<typeof setTimeout> | undefined

function block(event: Event) {
  if (event.cancelable) event.preventDefault()
  event.stopImmediatePropagation()
}

function onPointerDown(event: PointerEvent) {
  const target = getEventTarget(event) as Node | null
  clearTimeout(gestureResetTimer)
  blockedGesture = false
  if (!target || !target.isConnected || isExemptTarget(target)) return
  const blocked = isPointerBlocked(target)
  dismissOutside(target, event)
  if (blocked) {
    blockedGesture = true
    block(event)
  }
}

function dismissOutside(target: Node, event: Event) {
  // Walk from the topmost layer down. A layer containing the target (or whose descendant layer
  // contains it) stops the walk; a modal layer also stops it since it covers what is beneath.
  for (const layer of [...openLayers].reverse()) {
    if (layerContains(layer, target, { triggers: true })) return
    if (layer.dismissesOnOutsidePress()) layer.dismiss('outside-press', event)
    if (layer.isModal()) return
  }
}

function onGestureEvent(event: MouseEvent) {
  const release = event.type === 'pointerup' || event.type === 'mouseup'
  if (blockedGesture) {
    block(event)
    if (release) {
      clearTimeout(gestureResetTimer)
      gestureResetTimer = setTimeout(() => (blockedGesture = false))
    }
    return
  }
  // Releases always pass when the press was allowed, so drags that end outside still finish.
  const programmaticClick = event.type === 'click' && event.detail === 0
  if (!release && !programmaticClick && isPointerBlocked(getEventTarget(event) as Node | null))
    block(event)
}

function onHoverEvent(event: MouseEvent) {
  if (isPointerBlocked(getEventTarget(event) as Node | null)) block(event)
}

const GESTURE_EVENTS = [
  'mousedown',
  'pointerup',
  'mouseup',
  'click',
  'dblclick',
  'auxclick',
  'contextmenu',
] as const
const HOVER_EVENTS = ['pointerover', 'pointerenter', 'mouseover', 'mouseenter'] as const

function onKeyDown(event: KeyboardEvent) {
  if (event.key !== 'Escape' || event.isComposing || event.defaultPrevented) return
  const topmost = getTopmostLayer()
  if (!topmost || !topmost.dismissesOnEscape()) return
  event.stopPropagation()
  topmost.dismiss('escape-key', event)
}

let listenerCount = 0

export function retainGlobalListeners() {
  if (listenerCount++ === 0) {
    document.addEventListener('pointerdown', onPointerDown, true)
    for (const type of GESTURE_EVENTS) document.addEventListener(type, onGestureEvent, true)
    for (const type of HOVER_EVENTS) document.addEventListener(type, onHoverEvent, true)
    document.addEventListener('keydown', onKeyDown)
  }
}

export function releaseGlobalListeners() {
  if (--listenerCount === 0) {
    document.removeEventListener('pointerdown', onPointerDown, true)
    for (const type of GESTURE_EVENTS) document.removeEventListener(type, onGestureEvent, true)
    for (const type of HOVER_EVENTS) document.removeEventListener(type, onHoverEvent, true)
    document.removeEventListener('keydown', onKeyDown)
    clearTimeout(gestureResetTimer)
    blockedGesture = false
  }
}
