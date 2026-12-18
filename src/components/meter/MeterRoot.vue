<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import {
  clamp,
  formatRangeValue,
  mergeProps,
  useFormatLocale,
  valueToPercent,
  visuallyHidden,
} from '../../utils'
import { provideMeterRootContext, type MeterRootState } from './context'

export interface MeterRootProps extends PrimitiveProps {
  /** The current value. */
  value: number
  min?: number
  max?: number
  /** Options for formatting the value. Without them the value is shown as a percentage. */
  format?: Intl.NumberFormatOptions
  /** Locale used to format the value. Defaults to the runtime locale; `en-US` during SSR until hydration. */
  locale?: Intl.LocalesArgument
  /** Builds a human-readable `aria-valuetext`. */
  getAriaValueText?: (formattedValue: string, value: number) => string
  ariaValuetext?: string
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<MeterRootProps>(), {
  as: 'div',
  min: 0,
  max: 100,
  format: undefined,
  locale: undefined,
  getAriaValueText: undefined,
  ariaValuetext: undefined,
})

defineSlots<{ default?: (state: MeterRootState) => unknown }>()

const attrs = useAttrs()
const labelId = ref<string>()
const percentage = computed(() => {
  const raw = valueToPercent(props.value, props.min, props.max)
  return clamp(Number.isNaN(raw) ? 0 : raw, 0, 100)
})
const clampedValue = computed(() =>
  clamp(Number.isNaN(props.value) ? props.min : props.value, props.min, props.max),
)
// Formats the clamped value so the text matches `aria-valuenow` and the indicator fill. The trailing
// visually hidden span forces NVDA to read the label (mui/base-ui#4184).
const locale = useFormatLocale(() => props.locale)
const formattedValue = computed(() =>
  formatRangeValue(clampedValue.value, percentage.value, locale.value, props.format),
)

provideMeterRootContext({
  value: computed(() => props.value),
  clampedValue,
  min: computed(() => props.min),
  max: computed(() => props.max),
  percentage,
  formattedValue,
  labelId,
})

const rootProps = computed(() =>
  mergeProps(
    {
      role: 'meter',
      'aria-valuenow': clampedValue.value,
      'aria-valuemin': props.min,
      'aria-valuemax': props.max,
      'aria-valuetext':
        props.ariaValuetext ??
        (props.getAriaValueText
          ? props.getAriaValueText(formattedValue.value, props.value)
          : formattedValue.value),
      'aria-labelledby': labelId.value,
    },
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot />
    <span v-if="!asChild" role="presentation" :style="visuallyHidden">x</span>
  </Primitive>
</template>
