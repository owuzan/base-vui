<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps, valueToPercent } from '../../utils'
import { useSliderRootContext, type SliderIndicatorState } from './context'

export type SliderIndicatorProps = PrimitiveProps

defineOptions({ inheritAttrs: false })

withDefaults(defineProps<SliderIndicatorProps>(), { as: 'div' })

defineSlots<{ default?: (state: SliderIndicatorState) => unknown }>()

const attrs = useAttrs()
const ctx = useSliderRootContext('Indicator')

const style = computed(() => {
  const percents = ctx.values.value.map((v) => valueToPercent(v, ctx.min.value, ctx.max.value))
  const start = ctx.range.value ? percents[0] : 0
  const end = percents[percents.length - 1] ?? 0
  const from = ctx.range.value ? ctx.positionStyle(start) : '0%'
  const size = `calc(${ctx.positionStyle(end)} - ${from})`
  return ctx.orientation.value === 'vertical'
    ? { position: 'absolute', bottom: from, height: size, width: 'inherit' }
    : { position: 'absolute', insetInlineStart: from, width: size, height: 'inherit' }
})

const indicatorProps = computed(() =>
  mergeProps({ style: style.value }, ctx.stateAttrs.value, attrs),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="indicatorProps">
    <slot v-bind="ctx.state.value" />
  </Primitive>
</template>
