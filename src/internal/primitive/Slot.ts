import { Comment, Fragment, cloneVNode, defineComponent, type VNode } from 'vue'
import { mergeProps } from '../../utils/mergeProps'

function flatten(nodes: VNode[]): VNode[] {
  return nodes.flatMap((node) =>
    node.type === Fragment && Array.isArray(node.children)
      ? flatten(node.children as VNode[])
      : [node],
  )
}

/** Renders its single slot child with our attrs merged in; other child props win. */
export const Slot = defineComponent({
  name: 'PrimitiveSlot',
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    return () => {
      const children = flatten(slots.default?.() ?? []).filter((node) => node.type !== Comment)
      if (children.length !== 1) {
        if (import.meta.env?.DEV && children.length > 1) {
          throw new Error('[vue-base] `asChild` expects exactly one child element.')
        }
        return children
      }
      const child = children[0]
      const merged = mergeProps(attrs, child.props ?? {})
      // Cloning with extra props marks the vnode for full props diffing; the merged object then
      // replaces Vue's own merge so child props win and handlers are not duplicated.
      const cloned = cloneVNode(child, merged, true)
      cloned.props = merged
      return cloned
    }
  },
})
