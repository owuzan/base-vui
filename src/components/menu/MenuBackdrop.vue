<script setup lang="ts">
import { useAttrs } from 'vue'
import { useFloatingBackdrop } from '../../internal/floating'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { useTransitionStatus, type TransitionStatus } from '../../internal/transition'
import { useMenuRootContext } from './context'

export type MenuBackdropProps = PrimitiveProps

export interface MenuBackdropState {
  open: boolean
  transitionStatus: TransitionStatus
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<MenuBackdropProps>(), { as: 'div' })
defineSlots<{ default?: (state: MenuBackdropState) => unknown }>()

const ctx = useMenuRootContext('Backdrop')
const { forwardRef, element } = useForwardElement()
const { mounted, transitionAttrs, transitionStatus } = useTransitionStatus(ctx.open, element)
const { rootProps } = useFloatingBackdrop({
  attrs: useAttrs(),
  open: () => ctx.open.value,
  mounted: () => mounted.value,
  transitionAttrs: () => transitionAttrs.value,
  style: () => (ctx.openReason.value === 'trigger-hover' ? { pointerEvents: 'none' } : undefined),
})
</script>

<template>
  <Primitive v-if="mounted" :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot :open="ctx.open.value" :transition-status="transitionStatus" />
  </Primitive>
</template>
