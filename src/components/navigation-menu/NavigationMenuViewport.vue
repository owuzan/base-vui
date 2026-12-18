<script setup lang="ts">
import { onScopeDispose, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { useNavigationMenuRootContext } from './context'

export type NavigationMenuViewportProps = PrimitiveProps

export type NavigationMenuViewportState = Record<string, never>

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<NavigationMenuViewportProps>(), { as: 'div' })
defineSlots<{ default?: () => unknown }>()

const attrs = useAttrs()
const root = useNavigationMenuRootContext('Viewport')
const { forwardRef, element } = useForwardElement(root.viewportEl)
onScopeDispose(() => {
  if (root.viewportEl.value === element.value) root.viewportEl.value = null
})
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="attrs"><slot /></Primitive>
</template>
