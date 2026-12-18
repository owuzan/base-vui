<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps, useId, useLabelId } from '../../utils'
import { useComboboxGroupContext } from './context'
import { missingContextError } from '../../internal/context'

export interface ComboboxGroupLabelProps extends PrimitiveProps {
  id?: string
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ComboboxGroupLabelProps>(), { as: 'div' })

const attrs = useAttrs()
const group = useComboboxGroupContext()
if (!group) throw missingContextError('Combobox', 'GroupLabel', 'Group')
const id = useId(() => props.id, 'combobox-group-label')
useLabelId(group.labelId, id)

const rootProps = computed(() => mergeProps({ id: id.value }, attrs))
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps"><slot /></Primitive>
</template>
