<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { useProgressRootContext, type ProgressValueState } from './context'

export type ProgressValueProps = PrimitiveProps

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<ProgressValueProps>(), { as: 'span' })

defineSlots<{
  default?: (
    props: ProgressValueState & { formattedValue: string | null; value: number | null },
  ) => unknown
}>()

const root = useProgressRootContext('Value')
const attrs = useAttrs()
const rootProps = computed(() =>
  mergeProps({ 'aria-hidden': 'true' }, root.stateAttrs.value, attrs),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot
      :formatted-value="root.formattedValue.value ?? 'indeterminate'"
      :value="root.value.value"
      :status="root.status.value"
      >{{ root.formattedValue.value ?? '' }}</slot
    >
  </Primitive>
</template>
