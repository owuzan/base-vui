<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps, useId, useLabelId } from '../../utils'
import { useDialogRootContext } from './context'

export interface DialogTitleProps extends PrimitiveProps {
  id?: string
}

/** Base UI exposes no state for this part. */
export type DialogTitleState = Record<string, never>

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<DialogTitleProps>(), { as: 'h2' })
const attrs = useAttrs()
const context = useDialogRootContext('Title')
const id = useId(() => props.id, 'dialog-title')
useLabelId(context.titleId, id)
const rootProps = computed(() => mergeProps({ id: id.value }, attrs))
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps"><slot /></Primitive>
</template>
