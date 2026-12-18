<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { useSwitchRootContext, type SwitchRootState } from './context'

export type SwitchThumbProps = PrimitiveProps

defineOptions({ inheritAttrs: false })

withDefaults(defineProps<SwitchThumbProps>(), { as: 'span' })

defineSlots<{ default?: (state: SwitchRootState) => unknown }>()

const attrs = useAttrs()
const root = useSwitchRootContext('Thumb')
const thumbProps = computed(() => mergeProps(root.stateAttrs.value, attrs))
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="thumbProps">
    <slot v-bind="root.state.value" />
  </Primitive>
</template>
