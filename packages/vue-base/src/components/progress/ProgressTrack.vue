<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { useProgressRootContext, type ProgressTrackState } from './context'

export type ProgressTrackProps = PrimitiveProps

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<ProgressTrackProps>(), { as: 'div' })

defineSlots<{ default?: (state: ProgressTrackState) => unknown }>()

const root = useProgressRootContext('Track')
const attrs = useAttrs()
const rootProps = computed(() => mergeProps(root.stateAttrs.value, attrs))
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot :status="root.status.value" />
  </Primitive>
</template>
