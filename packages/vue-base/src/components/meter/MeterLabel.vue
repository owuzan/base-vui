<script setup lang="ts">
import { computed, onBeforeUnmount, useAttrs, watchEffect } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps, useId } from '../../utils'
import { useMeterRootContext } from './context'

export interface MeterLabelProps extends PrimitiveProps {
  id?: string
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<MeterLabelProps>(), { as: 'span', id: undefined })

const root = useMeterRootContext('Label')
const attrs = useAttrs()
const id = useId(() => props.id, 'meter-label')

watchEffect(() => (root.labelId.value = id.value))
onBeforeUnmount(() => (root.labelId.value = undefined))

const rootProps = computed(() => mergeProps({ id: id.value, role: 'presentation' }, attrs))
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps"><slot /></Primitive>
</template>
