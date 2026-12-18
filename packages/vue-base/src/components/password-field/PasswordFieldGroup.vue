<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { fieldStateAttrs } from '../field/useFieldRoot'
import { usePasswordFieldRootContext, type PasswordFieldGroupState } from './context'

export type PasswordFieldGroupProps = PrimitiveProps

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<PasswordFieldGroupProps>(), { as: 'div' })
defineSlots<{ default?: (state: PasswordFieldGroupState) => unknown }>()

const attrs = useAttrs()
const root = usePasswordFieldRootContext('Group')

const groupProps = computed(() =>
  mergeProps(
    dataAttrs({ revealed: root.state.value.revealed }),
    fieldStateAttrs(root.state.value),
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="groupProps">
    <slot v-bind="root.state.value" />
  </Primitive>
</template>
