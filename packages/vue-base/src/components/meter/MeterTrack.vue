<script setup lang="ts">
import { useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { useMeterRootContext } from './context'

export type MeterTrackProps = PrimitiveProps

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<MeterTrackProps>(), { as: 'div' })

useMeterRootContext('Track')
const attrs = useAttrs()
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="attrs"><slot /></Primitive>
</template>
