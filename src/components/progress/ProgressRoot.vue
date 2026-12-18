<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import {
  clamp,
  dataAttrs,
  formatRangeValue,
  mergeProps,
  useFormatLocale,
  valueToPercent,
  visuallyHidden,
} from '../../utils'
import { provideProgressRootContext, type ProgressRootState, type ProgressStatus } from './context'

export interface ProgressRootProps extends PrimitiveProps {
  /** The current value. `null` means indeterminate. */
  value: number | null
  min?: number
  max?: number
  /** Options for formatting the value. Without them the value is shown as a percentage. */
  format?: Intl.NumberFormatOptions
  /** Locale used to format the value. Defaults to the runtime locale; `en-US` during SSR until hydration. */
  locale?: Intl.LocalesArgument
  /** Builds a human-readable `aria-valuetext`. */
  getAriaValueText?: (formattedValue: string, value: number | null) => string
  ariaValuetext?: string
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<ProgressRootProps>(), {
  as: 'div',
  min: 0,
  max: 100,
  format: undefined,
  locale: undefined,
  getAriaValueText: undefined,
  ariaValuetext: undefined,
})

defineSlots<{ default?: (state: ProgressRootState) => unknown }>()

const attrs = useAttrs()
const labelId = ref<string>()

const value = computed(() =>
  props.value == null || !Number.isFinite(props.value) ? null : props.value,
)
const percentage = computed(() => {
  if (value.value === null) return null
  const raw = valueToPercent(value.value, props.min, props.max)
  return clamp(Number.isNaN(raw) ? 0 : raw, 0, 100)
})
const clampedValue = computed(() =>
  value.value === null ? null : clamp(value.value, props.min, props.max),
)
const status = computed<ProgressStatus>(() => {
  if (clampedValue.value === null) return 'indeterminate'
  return clampedValue.value === props.max ? 'complete' : 'progressing'
})
// Formats the clamped value so the text matches `aria-valuenow` and the indicator fill. The trailing
// visually hidden span forces NVDA to read the label (mui/base-ui#4184).
const locale = useFormatLocale(() => props.locale)
const formattedValue = computed(() =>
  value.value === null
    ? null
    : formatRangeValue(clampedValue.value, percentage.value, locale.value, props.format),
)
const stateAttrs = computed(() =>
  dataAttrs({
    indeterminate: status.value === 'indeterminate',
    progressing: status.value === 'progressing',
    complete: status.value === 'complete',
  }),
)

provideProgressRootContext({
  value,
  percentage,
  formattedValue,
  status,
  stateAttrs,
  labelId,
})

const state = computed<ProgressRootState>(() => ({ status: status.value }))

const rootProps = computed(() =>
  mergeProps(
    {
      role: 'progressbar',
      'aria-valuenow': clampedValue.value ?? undefined,
      'aria-valuemin': props.min,
      'aria-valuemax': props.max,
      'aria-valuetext':
        props.ariaValuetext ??
        (props.getAriaValueText
          ? props.getAriaValueText(formattedValue.value ?? '', props.value)
          : (formattedValue.value ?? 'indeterminate progress')),
      'aria-labelledby': labelId.value,
    },
    stateAttrs.value,
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
    <span v-if="!asChild" role="presentation" :style="visuallyHidden">x</span>
  </Primitive>
</template>
