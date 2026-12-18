<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps, useId, useLabelId } from '../../utils'
import { useDialogRootContext } from './context'

export interface DialogDescriptionProps extends PrimitiveProps {
  id?: string
}

/** Base UI exposes no state for this part. */
export type DialogDescriptionState = Record<string, never>

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<DialogDescriptionProps>(), { as: 'p' })
const attrs = useAttrs()
const context = useDialogRootContext('Description')
const id = useId(() => props.id, 'dialog-description')
useLabelId(context.descriptionId, id)
const rootProps = computed(() => mergeProps({ id: id.value }, attrs))
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps"><slot /></Primitive>
</template>
