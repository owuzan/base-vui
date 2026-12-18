<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps, useId, useLabelId } from '../../utils'
import { useListboxGroupContext } from './context'

export interface ListboxGroupLabelProps extends PrimitiveProps {
  id?: string
}

/** Base UI exposes no state for this part. */
export type ListboxGroupLabelState = Record<string, never>

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ListboxGroupLabelProps>(), { as: 'div' })
defineSlots<{ default?: () => unknown }>()

const attrs = useAttrs()
const group = useListboxGroupContext('GroupLabel')
const id = useId(() => props.id, 'listbox-group-label')
useLabelId(group.labelId, id)

const rootProps = computed(() => mergeProps({ id: id.value, 'aria-hidden': 'true' }, attrs))
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps"><slot /></Primitive>
</template>
