<script setup lang="ts">
import { useAttrs } from 'vue'
import { useFloatingBackdrop } from '../../internal/floating'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import type { TransitionStatus } from '../../internal/transition'
import { useComboboxRootContext } from './context'

export type ComboboxBackdropProps = PrimitiveProps

export interface ComboboxBackdropState {
  open: boolean
  transitionStatus: TransitionStatus
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<ComboboxBackdropProps>(), { as: 'div' })
defineSlots<{ default?: (state: ComboboxBackdropState) => unknown }>()

const ctx = useComboboxRootContext('Backdrop')
const { rendered, rootProps } = useFloatingBackdrop({
  attrs: useAttrs(),
  open: () => ctx.open.value,
  mounted: () => ctx.mounted.value,
  transitionAttrs: () => ctx.transitionAttrs.value,
})
</script>

<template>
  <Primitive v-if="rendered" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="{ open: ctx.open.value, transitionStatus: ctx.transitionStatus.value }" />
  </Primitive>
</template>
