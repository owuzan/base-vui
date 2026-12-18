<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils/mergeProps'
import {
  provideFieldItemContext,
  provideFieldLabelableContext,
  useFieldItemContext,
  useFieldRootContext,
  type FieldState,
} from './context'
import { createFieldLabelable, fieldStateAttrs } from './useFieldRoot'

export interface FieldItemProps extends PrimitiveProps {
  /** Ignores user interaction on the wrapped control. `disabled` on `Field.Root` takes precedence. */
  disabled?: boolean
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<FieldItemProps>(), { as: 'div' })

defineSlots<{ default?: (state: FieldState) => unknown }>()

const attrs = useAttrs()
const field = useFieldRootContext('Item')
const parentItem = useFieldItemContext()

const disabled = computed(
  () => field.disabled.value || !!parentItem?.disabled.value || props.disabled,
)
const state = computed<FieldState>(() => ({ ...field.state.value, disabled: disabled.value }))

provideFieldItemContext({ disabled })
provideFieldLabelableContext(createFieldLabelable())

const rootProps = computed(() => mergeProps(fieldStateAttrs(state.value), attrs))
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
