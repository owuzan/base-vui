import type { FunctionalComponent, VNodeChild } from 'vue'
import type { ToastNode } from './store'

export const isRenderableNode = (node: ToastNode | null | undefined) => node != null && node !== ''

/** Renders a toast `title`, `description` or action label (text, VNode or render function). */
export const RenderNode: FunctionalComponent<{ node?: ToastNode }> = (props): VNodeChild => {
  const { node } = props
  return typeof node === 'function' ? node() : node
}
RenderNode.props = ['node']
