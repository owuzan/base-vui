<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { useSliderRootContext, type SliderTrackState } from './context'

export type SliderTrackProps = PrimitiveProps

defineOptions({ inheritAttrs: false })

withDefaults(defineProps<SliderTrackProps>(), { as: 'div' })

defineSlots<{ default?: (state: SliderTrackState) => unknown }>()

const attrs = useAttrs()
const ctx = useSliderRootContext('Track')
const trackProps = computed(() =>
  mergeProps({ style: { position: 'relative' } }, ctx.stateAttrs.value, attrs),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="trackProps">
    <slot v-bind="ctx.state.value" />
  </Primitive>
</template>
