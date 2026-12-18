<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { useComboboxRootContext } from './context'

export type ComboboxEmptyProps = PrimitiveProps

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<ComboboxEmptyProps>(), { as: 'div' })

const attrs = useAttrs()
const ctx = useComboboxRootContext('Empty')

const rootProps = computed(() =>
  mergeProps({ role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, attrs),
)
</script>

<!-- The element stays mounted so screen readers announce its content changes. -->
<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-if="ctx.listEmpty.value" />
  </Primitive>
</template>
