<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps, useId, useLabelId } from '../../utils'
import type { FieldState } from '../field'
import { useComboboxRootContext } from './context'

export interface ComboboxLabelProps extends PrimitiveProps {
  id?: string
}

export type ComboboxLabelState = FieldState

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ComboboxLabelProps>(), { as: 'div' })
defineSlots<{ default?: (state: ComboboxLabelState) => unknown }>()

const attrs = useAttrs()
const ctx = useComboboxRootContext('Label')
const id = useId(() => props.id, 'combobox-label')
useLabelId(ctx.labelId, id)

function onClick() {
  const target = ctx.hasExternalInput.value ? ctx.inputEl.value : ctx.triggerEl.value
  target?.focus()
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
