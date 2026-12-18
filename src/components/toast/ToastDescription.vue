<script setup lang="ts">
import { computed, onBeforeUnmount, useAttrs, useSlots, watch } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps, useId } from '../../utils'
import { useToastRootContext } from './context'
import { isRenderableNode, RenderNode } from './renderNode'

export interface ToastDescriptionProps extends PrimitiveProps {
  id?: string
}

export interface ToastDescriptionState {
  type: string | undefined
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ToastDescriptionProps>(), { as: 'p' })
defineSlots<{ default?: (state: ToastDescriptionState) => unknown }>()

const attrs = useAttrs()
const slots = useSlots()
const root = useToastRootContext('Description')
const id = useId(() => props.id, 'toast-description')

const text = computed(() => root.toast().description)
const rendered = computed(() => !!slots.default || isRenderableNode(text.value))

watch(
  [rendered, id],
  ([value, currentId]) => (root.descriptionId.value = value ? currentId : undefined),
  { immediate: true },
)
onBeforeUnmount(() => (root.descriptionId.value = undefined))

const state = computed<ToastDescriptionState>(() => ({ type: root.toast().type }))
const rootProps = computed(() => mergeProps({ id: id.value }, dataAttrs({ ...state.value }), attrs))
</script>

<template>
  <Primitive v-if="rendered" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state"><RenderNode :node="text" /></slot>
  </Primitive>
</template>
