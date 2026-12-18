<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useFloatingBackdrop } from '../../internal/floating'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import type { TransitionStatus } from '../../internal/transition'
import { useNavigationMenuRootContext } from './context'

export type NavigationMenuBackdropProps = PrimitiveProps

export interface NavigationMenuBackdropState {
  open: boolean
  transitionStatus: TransitionStatus
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<NavigationMenuBackdropProps>(), { as: 'div' })
defineSlots<{ default?: (state: NavigationMenuBackdropState) => unknown }>()

const ctx = useNavigationMenuRootContext('Backdrop')
const { rendered, rootProps } = useFloatingBackdrop({
  attrs: useAttrs(),
  open: () => ctx.open.value,
  mounted: () => ctx.mounted.value,
  transitionAttrs: () => ctx.transitionAttrs.value,
})
const state = computed<NavigationMenuBackdropState>(() => ({
  open: ctx.open.value,
  transitionStatus: ctx.transitionStatus.value,
}))
</script>

<template>
  <Primitive v-if="rendered" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
