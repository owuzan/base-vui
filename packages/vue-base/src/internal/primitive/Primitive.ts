import { defineComponent, h, type Component, type PropType } from 'vue'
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
        return VOID_TAGS.has(props.as) ? h(props.as, attrs) : h(props.as, attrs, slots.default?.())
      }
      return h(props.as, attrs, slots)
    }
  },
})
