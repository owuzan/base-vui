<script setup lang="ts">
import { computed, onScopeDispose, useAttrs, watch } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps, useId } from '../../utils'
import { useSliderRootContext, type SliderLabelState } from './context'

export interface SliderLabelProps extends PrimitiveProps {
  id?: string
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<SliderLabelProps>(), { as: 'div' })

defineSlots<{ default?: (state: SliderLabelState) => unknown }>()

const attrs = useAttrs()
const ctx = useSliderRootContext('Label')
const id = useId(() => props.id, 'base-ui-slider-label')

watch(
  id,
  (value) => {
    ctx.labelId.value = value
  },
  { immediate: true },
)
onScopeDispose(() => {
  if (ctx.labelId.value === id.value) ctx.labelId.value = undefined
})

function onClick() {
  const thumb = ctx.thumbs.value.find((item) => !item.data.disabled)
  thumb?.data.input?.focus()
}

const labelProps = computed(() =>
  mergeProps({ id: id.value, onClick }, ctx.stateAttrs.value, attrs),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="labelProps">
    <slot v-bind="ctx.state.value" />
  </Primitive>
</template>
