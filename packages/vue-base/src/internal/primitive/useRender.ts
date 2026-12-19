import {
  h,
  isRef,
  isVNode,
  toValue,
  type Component,
  type ComponentPublicInstance,
  type MaybeRefOrGetter,
  type Ref,
  type Slots,
  type VNode,
  type VNodeArrayChildren,
  type VNodeChild,
} from 'vue'
import { mergeBaseUIProps } from '../../utils/mergeProps'
import { getStateAttributesProps, type StateAttributesMapping } from '../../utils/stateAttributes'
import { Primitive, type AsTag, type PrimitiveProps } from './Primitive'
import { resolveElement } from './useForwardElement'

type Props = Record<string, unknown>

/** Element to render instead of the default one, or a function that renders it. */
export type UseRenderRenderProp<State = Record<string, unknown>> =
  VNode | ((props: Props, state: State, children: VNodeArrayChildren | undefined) => VNodeChild)

export type UseRenderRef =
  Ref<Element | null | undefined> | ((element: Element | null) => void) | null | undefined

/** Public props of a component built with `useRender`. */
export interface UseRenderComponentProps<State = Record<string, unknown>> extends PrimitiveProps {
  /** Element or render function overriding the default element. */
  render?: UseRenderRenderProp<State>
}

export interface UseRenderParameters<State extends object = Record<string, unknown>> {
  /** Element or render function overriding the default element. Ignored when `as` or `asChild` is set. */
  render?: UseRenderRenderProp<State>
  /** Tag or component to render. */
  as?: AsTag | Component
  /** Render the single default slot child, merging the props onto it. */
  asChild?: boolean
  /** Tag rendered when neither `render` nor `as` is given. @default 'div' */
  defaultTagName?: AsTag
  /** Props for the element, usually `mergeProps(ownProps, attrs)`. */
  props?: Props
  /** Component state: converted to `data-*` attributes and passed to `render` and the default slot. */
  state?: State
  /** Custom state to data attribute conversion per state key. */
  stateAttributesMapping?: StateAttributesMapping<State>
  /** Refs receiving the rendered DOM element, merged with `props.ref`. */
  ref?: UseRenderRef | UseRenderRef[]
  /** When `false`, nothing is rendered. @default true */
  enabled?: boolean
  /** Component slots; the default slot is the content and receives `state`. */
  slots?: { default?: (state: State) => VNodeChild }
}

function assignRef(target: unknown, element: Element | null) {
  if (typeof target === 'function') target(element)
  else if (isRef(target)) target.value = element
}

/**
 * Vue counterpart of Base UI's `useRender`. Returns a render function (return it from `setup`)
 * that renders the element with state data attributes, merged refs and `render`/`as`/`asChild`.
 * Pass the parameters as a getter so they are read reactively on every render.
 */
export function useRender<State extends object = Record<string, unknown>>(
  parameters: MaybeRefOrGetter<UseRenderParameters<State>>,
): () => VNode | null {
  let targets: unknown[] = []
  const forwardRef = (value: Element | ComponentPublicInstance | null) => {
    const element = resolveElement<Element>(value)
    for (const target of targets) assignRef(target, element)
  }

  return () => {
    const params = toValue(parameters)
    if (params.enabled === false) {
      targets = []
      return null
    }
    const state = (params.state ?? {}) as State
    const { ref: propsRef, ...props } = params.props ?? {}
    const nextTargets: unknown[] = [...([] as unknown[]).concat(params.ref ?? []), propsRef]
    const merged: Props = {
      ...getStateAttributesProps(state, params.stateAttributesMapping),
      ...props,
    }
    const children = () => params.slots?.default?.(state) as VNodeArrayChildren | undefined
    // Without a slot, pass none: an empty slot renders a comment, which a textarea shows as text.
    const slots = params.slots?.default ? { default: children } : undefined
    const render = params.as || params.asChild ? undefined : params.render

    if (typeof render === 'function') {
      targets = nextTargets
      return (render({ ...merged, ref: forwardRef }, state, children()) as VNode) ?? null
    }

    if (isVNode(render)) {
      const { ref: childRef, ...childProps } = (render.props ?? {}) as Props
      targets = [...nextTargets, childRef]
      const elementProps = { ...mergeBaseUIProps(merged, childProps), ref: forwardRef }
      const content = render.children ?? children()
      if (typeof render.type === 'string') {
        return h(render.type, elementProps, content as VNodeArrayChildren)
      }
      return h(render.type as Component, elementProps, (render.children ?? slots) as Slots)
    }

    targets = nextTargets
    return h(
      Primitive,
      {
        ...merged,
        as: params.as ?? params.defaultTagName ?? 'div',
        asChild: params.asChild,
        ref: forwardRef,
      },
      slots,
    )
  }
}
