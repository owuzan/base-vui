<script setup lang="ts">
import { useAttrs } from 'vue'
import { useFloatingBackdrop } from '../../internal/floating'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import type { TransitionStatus } from '../../internal/transition'
import { useSelectRootContext } from './context'

export type SelectBackdropProps = PrimitiveProps

export interface SelectBackdropState {
  open: boolean
  transitionStatus: TransitionStatus
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<SelectBackdropProps>(), { as: 'div' })
defineSlots<{ default?: (state: SelectBackdropState) => unknown }>()

const ctx = useSelectRootContext('Backdrop')
const { rendered, rootProps } = useFloatingBackdrop({
  attrs: useAttrs(),
  open: () => ctx.open.value,
  mounted: () => ctx.mounted.value,
  transitionAttrs: () => ctx.transitionAttrs.value,
})
</script>

<template>
  <Primitive v-if="rendered" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot :open="ctx.open.value" :transition-status="ctx.transitionStatus.value" />
  </Primitive>
</template>
