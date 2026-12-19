import {
  Comment,
  defineComponent,
  Fragment,
  h,
  type Component,
  type PropType,
  type VNode,
  type VNodeArrayChildren,
} from 'vue'
import { Slot } from './Slot'

export type AsTag = keyof HTMLElementTagNameMap | (string & {})

export interface PrimitiveProps {
  /** Element tag or component to render. */
  as?: AsTag | Component
  /** Render the single slot child instead, merging props, class, style, handlers and refs. */
  asChild?: boolean
}

const VOID_TAGS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'source',
  'track',
  'wbr',
])

// An empty compiled slot is an empty fragment, which server-renders as comments that a textarea shows as text.
function hasContent(children: VNodeArrayChildren | undefined): boolean {
  return !!children?.some((child) => {
    if (Array.isArray(child)) return hasContent(child)
    if (child == null || typeof child === 'boolean') return false
    if (typeof child !== 'object') return true
    const node = child as VNode
    if (node.type === Comment) return false
    if (node.type === Fragment) return hasContent(node.children as VNodeArrayChildren)
    return true
  })
}

export const Primitive = defineComponent({
  name: 'Primitive',
  inheritAttrs: false,
  props: {
    as: { type: [String, Object, Function] as PropType<AsTag | Component>, default: 'div' },
    asChild: { type: Boolean, default: false },
  },
  setup(props, { attrs, slots }) {
    return () => {
      if (props.asChild) return h(Slot, attrs, slots)
      if (typeof props.as === 'string') {
        if (VOID_TAGS.has(props.as)) return h(props.as, attrs)
        const children = slots.default?.()
        return hasContent(children) ? h(props.as, attrs, children) : h(props.as, attrs)
      }
      return h(props.as, attrs, slots)
    }
  },
})
