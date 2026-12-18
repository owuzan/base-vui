<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { useNumberFieldRootContext, type NumberFieldGroupState } from './context'

export type NumberFieldGroupProps = PrimitiveProps

defineOptions({ inheritAttrs: false })

withDefaults(defineProps<NumberFieldGroupProps>(), { as: 'div' })

defineSlots<{ default?: (state: NumberFieldGroupState) => unknown }>()

const attrs = useAttrs()
const ctx = useNumberFieldRootContext('Group')
const groupProps = computed(() => mergeProps({ role: 'group' }, ctx.stateAttrs.value, attrs))
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="groupProps">
    <slot v-bind="ctx.state.value" />
  </Primitive>
</template>
