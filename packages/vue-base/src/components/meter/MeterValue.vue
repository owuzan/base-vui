<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { useMeterRootContext } from './context'

export type MeterValueProps = PrimitiveProps

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<MeterValueProps>(), { as: 'span' })

defineSlots<{ default?: (props: { formattedValue: string; value: number }) => unknown }>()

const root = useMeterRootContext('Value')
const attrs = useAttrs()
const rootProps = computed(() => mergeProps({ 'aria-hidden': 'true' }, attrs))
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot :formatted-value="root.formattedValue.value" :value="root.value.value">{{
      root.formattedValue.value
    }}</slot>
  </Primitive>
</template>
