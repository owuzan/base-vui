<script setup lang="ts">
import { computed, onScopeDispose, useAttrs, watch } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils/mergeProps'
import { useId } from '../../utils/useId'
import { useFieldLabelableContext, useFieldRootContext, type FieldState } from './context'
import { fieldStateAttrs } from './useFieldRoot'

export interface FieldDescriptionProps extends PrimitiveProps {
  id?: string
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<FieldDescriptionProps>(), { as: 'p' })

defineSlots<{ default?: (state: FieldState) => unknown }>()

const attrs = useAttrs()
const field = useFieldRootContext('Description')
const labelable = useFieldLabelableContext()
const id = useId(() => props.id, 'base-ui-description')

let remove: (() => void) | undefined
watch(
  id,
  (value) => {
    remove?.()
    remove = labelable?.addMessageId(value)
  },
  { immediate: true },
)
onScopeDispose(() => remove?.())

const rootProps = computed(() =>
  mergeProps({ id: id.value }, fieldStateAttrs(field.state.value), attrs),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="field.state.value" />
  </Primitive>
</template>
