<script setup lang="ts">
import { computed, onBeforeUnmount, useAttrs, useSlots, watch } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps, useId } from '../../utils'
import { useToastRootContext } from './context'
import { isRenderableNode, RenderNode } from './renderNode'

export interface ToastTitleProps extends PrimitiveProps {
  id?: string
}

export interface ToastTitleState {
  type: string | undefined
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ToastTitleProps>(), { as: 'h2' })
defineSlots<{ default?: (state: ToastTitleState) => unknown }>()

const attrs = useAttrs()
const slots = useSlots()
const root = useToastRootContext('Title')
const id = useId(() => props.id, 'toast-title')

const text = computed(() => root.toast().title)
const rendered = computed(() => !!slots.default || isRenderableNode(text.value))

watch(
  [rendered, id],
  ([value, currentId]) => (root.titleId.value = value ? currentId : undefined),
  { immediate: true },
)
onBeforeUnmount(() => (root.titleId.value = undefined))

const state = computed<ToastTitleState>(() => ({ type: root.toast().type }))
const rootProps = computed(() => mergeProps({ id: id.value }, dataAttrs({ ...state.value }), attrs))
</script>

<template>
  <Primitive v-if="rendered" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state"><RenderNode :node="text" /></slot>
  </Primitive>
</template>
