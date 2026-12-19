import {
  computed,
  inject,
  onScopeDispose,
  provide,
  shallowReactive,
  toValue,
  watch,
  type ComputedRef,
  type InjectionKey,
  type MaybeRefOrGetter,
} from 'vue'
import { unrefElement, type MaybeElementRef } from '../../utils/dom'
import { isClient } from '../../utils/ssr'
import {
  getSubtreeElements,
  layerContains,
  openLayers,
  pushOpenLayer,
  releaseGlobalListeners,
  removeOpenLayer,
  retainGlobalListeners,
  type LayerDismissReason,
  type LayerNode,
} from './layerTree'

export interface UseLayerOptions {
  open: MaybeRefOrGetter<boolean>
  /** Content elements of the layer (popup, positioner, backdrop...). */
  elements: MaybeRefOrGetter<MaybeElementRef[]>
  /** Elements that are not content but whose presses are never "outside" (triggers, anchors). */
  triggers?: MaybeRefOrGetter<MaybeElementRef[]>
  /** Outside elements that stay interactive while the layer is modal (e.g. the menubar). */
  cutout?: MaybeRefOrGetter<MaybeElementRef[]>
  onDismiss?: (reason: LayerDismissReason, event: Event) => void
  dismissOnOutsidePress?: MaybeRefOrGetter<boolean>
  dismissOnEscape?: MaybeRefOrGetter<boolean>
  /** Modal layers block outside presses from reaching the layers beneath them. */
  modal?: MaybeRefOrGetter<boolean>
  /** Free-form tag, e.g. `'dialog'`, to tell nested layer types apart. */
  kind?: string
}

export interface LayerApi {
  node: LayerNode
  /** The nearest ancestor layer, if any. */
  parent: LayerNode | null
  isTopmost: ComputedRef<boolean>
  /** Direct child layers that are open. */
  openChildren: ComputedRef<LayerNode[]>
  /** Whether any descendant layer is open. */
  hasOpenChildLayers: ComputedRef<boolean>
  /** Content elements of this layer and all descendant layers. */
  subtreeElements: ComputedRef<HTMLElement[]>
  contains: (target: Node | null | undefined, options?: { triggers?: boolean }) => boolean
}

const LayerKey: InjectionKey<LayerNode> = Symbol('base-vui:layer')

let nextId = 0

function resolveElements(list: MaybeRefOrGetter<MaybeElementRef[]> | undefined): HTMLElement[] {
  if (!list) return []
  return toValue(list)
    .map((item) => unrefElement(item))
    .filter((el): el is HTMLElement => !!el)
}

function hasOpenDescendant(node: LayerNode): boolean {
  for (const child of node.children) if (child.isOpen() || hasOpenDescendant(child)) return true
  return false
}

export function useParentLayer(): LayerNode | null {
  return inject(LayerKey, null)
}

/** Registers a floating layer in the shared tree, which handles outside press and Escape. */
export function useLayer(options: UseLayerOptions): LayerApi {
  const parent = useParentLayer()
  const open = computed(() => toValue(options.open))
  const elements = computed(() => resolveElements(options.elements))
  const triggers = computed(() => resolveElements(options.triggers))
  const cutout = computed(() => resolveElements(options.cutout))
  const modal = computed(() => !!toValue(options.modal))

  const node: LayerNode = {
    id: ++nextId,
    kind: options.kind,
    parent,
    children: shallowReactive(new Set<LayerNode>()),
    isOpen: () => open.value,
    isModal: () => modal.value,
    getElements: () => elements.value,
    getTriggers: () => triggers.value,
    getCutout: () => cutout.value,
    dismissesOnOutsidePress: () => toValue(options.dismissOnOutsidePress) ?? true,
    dismissesOnEscape: () => toValue(options.dismissOnEscape) ?? true,
    dismiss: (reason, event) => options.onDismiss?.(reason, event),
  }

  provide(LayerKey, node)

  // The layer tree and its document listeners are module state: never touch them on the server.
  if (isClient) {
    parent?.children.add(node)
    retainGlobalListeners()

    watch(
      open,
      (value) => {
        if (value) pushOpenLayer(node)
        else removeOpenLayer(node)
      },
      { immediate: true, flush: 'sync' },
    )

    onScopeDispose(() => {
      removeOpenLayer(node)
      parent?.children.delete(node)
      releaseGlobalListeners()
    })
  }

  return {
    node,
    parent,
    isTopmost: computed(() => openLayers[openLayers.length - 1] === node),
    openChildren: computed(() => [...node.children].filter((child) => child.isOpen())),
    hasOpenChildLayers: computed(() => hasOpenDescendant(node)),
    subtreeElements: computed(() => getSubtreeElements(node)),
    contains: (target, opts) => layerContains(node, target, opts),
  }
}
