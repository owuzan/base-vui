<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs } from '../../utils/dataAttrs'
import { mergeProps } from '../../utils/mergeProps'
import { useId, useLabelId } from '../../utils/useId'
import { useFieldsetRootContext } from './context'
import type { FieldsetState } from './FieldsetRoot.vue'

export interface FieldsetLegendProps extends PrimitiveProps {
  id?: string
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<FieldsetLegendProps>(), { as: 'div' })

defineSlots<{ default?: (state: FieldsetState) => unknown }>()

const attrs = useAttrs()
const fieldset = useFieldsetRootContext('Legend')
const id = useId(() => props.id, 'base-ui-legend')

useLabelId(fieldset.legendId, id)

const state = computed<FieldsetState>(() => ({ disabled: fieldset.disabled.value }))
const rootProps = computed(() =>
  mergeProps({ id: id.value }, dataAttrs({ disabled: state.value.disabled }), attrs),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
