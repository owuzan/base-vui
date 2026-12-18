<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs } from '../../utils/dataAttrs'
import { mergeProps } from '../../utils/mergeProps'
import { provideFieldsetContext, useFieldsetContext } from './context'

export interface FieldsetRootProps extends PrimitiveProps {
  /** Disables the fieldset and every field inside it. */
  disabled?: boolean
}

export interface FieldsetState {
  disabled: boolean
}

export type FieldsetRootState = FieldsetState
export type FieldsetLegendState = FieldsetState

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<FieldsetRootProps>(), { as: 'fieldset' })

defineSlots<{ default?: (state: FieldsetState) => unknown }>()

const attrs = useAttrs()
const parent = useFieldsetContext()
const disabled = computed(() => !!parent?.disabled.value || props.disabled)
const legendId = ref<string>()

provideFieldsetContext({ disabled, legendId })

const state = computed<FieldsetState>(() => ({ disabled: disabled.value }))
const rootProps = computed(() =>
  mergeProps(
    {
      'aria-labelledby': legendId.value,
      disabled: disabled.value || undefined,
    },
    dataAttrs({ disabled: disabled.value }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
