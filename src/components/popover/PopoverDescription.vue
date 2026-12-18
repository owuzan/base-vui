<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps, useId, useLabelId } from '../../utils'
import { usePopoverRootContext } from './context'

export interface PopoverDescriptionProps extends PrimitiveProps {
  id?: string
}

export type PopoverDescriptionState = Record<string, never>

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<PopoverDescriptionProps>(), { as: 'p' })

const attrs = useAttrs()
const ctx = usePopoverRootContext('Description')
const id = useId(() => props.id, 'popover-description')
useLabelId(ctx.descriptionId, id)

const rootProps = computed(() => mergeProps({ id: id.value }, attrs))
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps"><slot /></Primitive>
</template>
