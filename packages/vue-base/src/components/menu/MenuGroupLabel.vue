<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps, useId, useLabelId } from '../../utils'
import { useOptionalMenuGroupContext } from './context'

export interface MenuGroupLabelProps extends PrimitiveProps {
  id?: string
}

export type MenuGroupLabelState = Record<string, never>

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<MenuGroupLabelProps>(), { as: 'div' })

const attrs = useAttrs()
const group = useOptionalMenuGroupContext()
const id = useId(() => props.id, 'menu-group-label')
if (group) {
  useLabelId(group.labelId, id)
}
const rootProps = computed(() => mergeProps({ id: id.value }, attrs))
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps"><slot /></Primitive>
</template>
