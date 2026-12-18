<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps, useId, useLabelId } from '../../utils'
import type { FieldState } from '../field'
import { useSelectRootContext } from './context'

export interface SelectLabelProps extends PrimitiveProps {
  id?: string
}

export type SelectLabelState = FieldState

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<SelectLabelProps>(), { as: 'div' })
defineSlots<{ default?: (state: SelectLabelState) => unknown }>()

const attrs = useAttrs()
const ctx = useSelectRootContext('Label')
const id = useId(() => props.id, 'select-label')
useLabelId(ctx.labelId, id)

function onClick() {
  ctx.triggerEl.value?.focus()
}

const rootProps = computed(() =>
  mergeProps({ id: id.value, onClick }, ctx.field.stateAttrs.value, attrs),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="ctx.field.state.value" />
  </Primitive>
</template>
