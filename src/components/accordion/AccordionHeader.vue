<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { useAccordionItemContext, type AccordionItemState } from './context'

export type AccordionHeaderProps = PrimitiveProps

defineOptions({ inheritAttrs: false })

withDefaults(defineProps<AccordionHeaderProps>(), { as: 'h3' })

defineSlots<{ default?: (state: AccordionItemState) => unknown }>()

const attrs = useAttrs()
const item = useAccordionItemContext('Header')

const state = item.state

const headerProps = computed(() =>
  mergeProps(
    dataAttrs({ open: item.open.value, disabled: item.disabled.value, index: item.index.value }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="headerProps">
    <slot v-bind="state" />
  </Primitive>
</template>
