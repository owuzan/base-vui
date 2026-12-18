<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { useSliderRootContext, type SliderValueState } from './context'

export type SliderValueProps = PrimitiveProps

export interface SliderValueSlotProps extends SliderValueState {
  formattedValues: string[]
}

defineOptions({ inheritAttrs: false })

withDefaults(defineProps<SliderValueProps>(), { as: 'output' })

defineSlots<{ default?: (props: SliderValueSlotProps) => unknown }>()

const attrs = useAttrs()
const ctx = useSliderRootContext('Value')

const slotProps = computed<SliderValueSlotProps>(() => ({
  ...ctx.state.value,
  formattedValues: ctx.formattedValues.value,
}))

const valueProps = computed(() =>
  mergeProps(
    {
      for: ctx.thumbs.value.map((thumb) => thumb.data.inputId()).join(' ') || undefined,
      'aria-live': 'off',
    },
    ctx.stateAttrs.value,
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="valueProps">
    <slot v-bind="slotProps">{{ ctx.formattedValues.value.join(' – ') }}</slot>
  </Primitive>
</template>
