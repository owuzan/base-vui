<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps, useId, useLabelId } from '../../utils'
import { usePopoverRootContext } from './context'

export interface PopoverTitleProps extends PrimitiveProps {
  id?: string
}

export type PopoverTitleState = Record<string, never>

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<PopoverTitleProps>(), { as: 'h2' })

const attrs = useAttrs()
const ctx = usePopoverRootContext('Title')
const id = useId(() => props.id, 'popover-title')
useLabelId(ctx.titleId, id)

const rootProps = computed(() => mergeProps({ id: id.value }, attrs))
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps"><slot /></Primitive>
</template>
