<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { useMeterRootContext } from './context'

export type MeterIndicatorProps = PrimitiveProps

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<MeterIndicatorProps>(), { as: 'div' })

const root = useMeterRootContext('Indicator')
const attrs = useAttrs()

const rootProps = computed(() =>
  mergeProps(
    {
      style: { insetInlineStart: 0, height: 'inherit', width: `${root.percentage.value}%` },
    },
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps"><slot /></Primitive>
</template>
