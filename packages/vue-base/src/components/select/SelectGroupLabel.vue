<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps, useId, useLabelId } from '../../utils'
import { useOptionalSelectGroupContext } from './context'

export interface SelectGroupLabelProps extends PrimitiveProps {
  id?: string
}

/** Base UI exposes no state for this part. */
export type SelectGroupLabelState = Record<string, never>

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<SelectGroupLabelProps>(), { as: 'div' })
defineSlots<{ default?: () => unknown }>()

const attrs = useAttrs()
const group = useOptionalSelectGroupContext()
const id = useId(() => props.id, 'select-group-label')
if (group) {
  useLabelId(group.labelId, id)
}
const rootProps = computed(() => mergeProps({ id: id.value }, attrs))
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps"><slot /></Primitive>
</template>
