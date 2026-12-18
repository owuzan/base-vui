<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { useProgressRootContext, type ProgressIndicatorState } from './context'

export type ProgressIndicatorProps = PrimitiveProps

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<ProgressIndicatorProps>(), { as: 'div' })

defineSlots<{ default?: (state: ProgressIndicatorState) => unknown }>()

const root = useProgressRootContext('Indicator')
const attrs = useAttrs()

const rootProps = computed(() =>
  mergeProps(
    {
      style:
        root.percentage.value === null
          ? undefined
          : { insetInlineStart: 0, height: 'inherit', width: `${root.percentage.value}%` },
    },
    root.stateAttrs.value,
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot :status="root.status.value" />
  </Primitive>
</template>
