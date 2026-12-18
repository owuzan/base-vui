<script setup lang="ts">
import { computed, useAttrs, useSlots } from 'vue'
import { useButton } from '../../internal/button'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { useToastRootContext } from './context'
import { isRenderableNode, RenderNode } from './renderNode'

export interface ToastActionProps extends PrimitiveProps {
  disabled?: boolean
  /** Set to `false` when rendering something other than a native `<button>`. */
  nativeButton?: boolean
}

export interface ToastActionState {
  type: string | undefined
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ToastActionProps>(), { as: 'button', nativeButton: true })
defineSlots<{ default?: (state: ToastActionState) => unknown }>()

const attrs = useAttrs()
const slots = useSlots()
const root = useToastRootContext('Action')

const buttonProps = useButton({
  disabled: () => props.disabled,
  native: () => props.nativeButton,
})
const state = computed<ToastActionState>(() => ({ type: root.toast().type }))
const actionProps = computed(() => {
  const { children: _children, ...rest } = root.toast().actionProps ?? {}
  return rest
})
const label = computed(() => root.toast().actionProps?.children)
const rendered = computed(() => isRenderableNode(label.value) || !!slots.default)

const rootProps = computed(() =>
  mergeProps(buttonProps.value, dataAttrs({ ...state.value }), attrs, actionProps.value),
)
</script>

<template>
  <Primitive v-if="rendered" :as="as" :as-child="asChild" v-bind="rootProps">
    <RenderNode v-if="isRenderableNode(label)" :node="label" />
    <slot v-else v-bind="state" />
  </Primitive>
</template>
