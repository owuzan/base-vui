<script setup lang="ts">
import { computed, toValue, useAttrs, type MaybeRef } from 'vue'
import { Portal, type PortalContainer } from '../../internal/portal'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'

export interface ToastPortalProps extends PrimitiveProps {
  /** Element, shadow root, selector or ref to portal into. Defaults to `document.body`. */
  container?: PortalContainer | ShadowRoot | MaybeRef<HTMLElement | ShadowRoot | null>
}

export type ToastPortalState = Record<string, never>

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ToastPortalProps>(), { as: 'div' })
const attrs = useAttrs()
// Teleport only needs `insertBefore` on its target, which a ShadowRoot provides.
const target = computed(() => toValue(props.container) as PortalContainer)
</script>

<template>
  <Portal :container="target">
    <Primitive :as="as" :as-child="asChild" v-bind="attrs"><slot /></Primitive>
  </Portal>
</template>
