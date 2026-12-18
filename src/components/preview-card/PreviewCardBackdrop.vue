<script setup lang="ts">
import { useAttrs } from 'vue'
import { useFloatingBackdrop } from '../../internal/floating'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import type { TransitionStatus } from '../../internal/transition'
import { usePreviewCardRootContext } from './context'

export type PreviewCardBackdropProps = PrimitiveProps

export interface PreviewCardBackdropState {
  open: boolean
  transitionStatus: TransitionStatus
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<PreviewCardBackdropProps>(), { as: 'div' })
defineSlots<{ default?: (state: PreviewCardBackdropState) => unknown }>()

const ctx = usePreviewCardRootContext('Backdrop')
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
