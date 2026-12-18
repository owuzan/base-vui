<script setup lang="ts">
import { computed, onBeforeUnmount, useAttrs, watchEffect } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps, useId } from '../../utils'
import { useProgressRootContext, type ProgressLabelState } from './context'

export interface ProgressLabelProps extends PrimitiveProps {
  id?: string
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ProgressLabelProps>(), { as: 'span', id: undefined })

defineSlots<{ default?: (state: ProgressLabelState) => unknown }>()

const root = useProgressRootContext('Label')
const attrs = useAttrs()
const id = useId(() => props.id, 'progress-label')

watchEffect(() => (root.labelId.value = id.value))
onBeforeUnmount(() => (root.labelId.value = undefined))

const rootProps = computed(() =>
  mergeProps({ id: id.value, role: 'presentation' }, root.stateAttrs.value, attrs),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot :status="root.status.value" />
  </Primitive>
</template>
