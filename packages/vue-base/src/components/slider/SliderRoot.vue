<script setup lang="ts">
import { computed, ref, shallowRef, useAttrs, watch } from 'vue'
import { useDirection } from '../../internal/direction'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import {
  clamp,
  contains,
  createChangeDetails,
  dataAttrs,
  formatNumber,
  mergeProps,
  useControllableState,
  useFormatLocale,
  useId,
} from '../../utils'
import { useFieldControl } from '../field'
import {
  SliderThumbCollection,
  provideSliderRootContext,
  type SliderChangeEventDetails,
  type SliderChangeReason,
  type SliderCommitEventDetails,
  type SliderOrientation,
  type SliderRootState,
  type SliderThumbAlignment,
  type SliderThumbCollisionBehavior,
} from './context'
import { resolveThumbValues } from './values'

export type SliderValue = number | readonly number[]

export interface SliderRootProps extends PrimitiveProps {
  id?: string
  /** Name submitted with each thumb's input. */
  name?: string
  /** Associates the thumb inputs with a form outside the component. */
  form?: string
  /** Controlled value (`v-model`); an array renders a range slider with one thumb per entry. */
  modelValue?: SliderValue
  /** Initial value when uncontrolled. */
  defaultValue?: SliderValue
  min?: number
  max?: number
  step?: number
  /** Step for Page Up/Page Down and Shift + arrow keys. */
  largeStep?: number
  /** Minimum number of steps between the values of a range slider. */
  minStepsBetweenValues?: number
  orientation?: SliderOrientation
  disabled?: boolean
  /** `Intl.NumberFormat` options for the displayed values. */
  format?: Intl.NumberFormatOptions
  /** Locale used to format the values. Defaults to the runtime locale; `en-US` during SSR until hydration. */
  locale?: Intl.LocalesArgument
  /** How thumbs are aligned at the ends of the track. */
  thumbAlignment?: SliderThumbAlignment
  /** How thumbs behave when they collide while dragging. */
  thumbCollisionBehavior?: SliderThumbCollisionBehavior
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<SliderRootProps>(), {
  as: 'div',
  modelValue: undefined,
  defaultValue: undefined,
  min: 0,
  max: 100,
  step: 1,
  largeStep: 10,
  minStepsBetweenValues: 0,
  orientation: 'horizontal',
  format: undefined,
  locale: undefined,
  thumbAlignment: 'center',
  thumbCollisionBehavior: 'push',
})

const emit = defineEmits<{
  'update:modelValue': [value: SliderValue]
  valueChange: [value: SliderValue, details: SliderChangeEventDetails]
  valueCommitted: [value: SliderValue, details: SliderCommitEventDetails]
}>()

defineSlots<{ default?: (state: SliderRootState) => unknown }>()

const attrs = useAttrs()
const direction = useDirection()
const collection = SliderThumbCollection.provideCollection()
const controlEl = shallowRef<HTMLElement | null>(null)
const activeThumbIndex = ref(-1)
const lastUsedThumbIndex = ref(-1)
const dragging = ref(false)
const labelId = ref<string>()
const thumbSize = ref(0)

const model = useControllableState<SliderValue>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue ?? props.min,
  onChange: (next) => emit('update:modelValue', next),
})

const range = computed(() => Array.isArray(model.value))
const values = computed(() => {
  const raw = model.value
  const list = Array.isArray(raw) ? [...(raw as number[])] : [raw as number]
  return list.map((v) => clamp(v, props.min, props.max)).sort((a, b) => a - b)
})

const rootId = useId(() => props.id, 'base-ui-slider')

const field = useFieldControl({
  name: () => props.name,
  disabled: () => props.disabled,
  value: () => model.value,
  validationElement: () => collection.items.value[0]?.data.input,
  focusElement: () => collection.items.value[0]?.data.input,
})

const isDisabled = computed(() => field.disabled.value)
const locale = useFormatLocale(() => props.locale)
const formattedValues = computed(() =>
  values.value.map((v) => formatNumber(v, locale.value, props.format)),
)

function toModel(list: number[]): SliderValue {
  return range.value ? list : list[0]
}

let lastCommitted = values.value.slice()
/** The last values set, read on commit before a controlled parent re-renders. */
let pendingValues: number[] | null = null

function setThumbValue(
  index: number,
  value: number,
  reason: SliderChangeReason,
  event?: Event,
  behavior: SliderThumbCollisionBehavior = props.thumbCollisionBehavior,
) {
  const resolved = resolveThumbValues(values.value, index, value, {
    min: props.min,
    max: props.max,
    minDistance: props.minStepsBetweenValues * props.step,
    behavior,
  })
  if (resolved.values.every((v, i) => v === values.value[i])) return index
  const next = toModel(resolved.values)
  const details = createChangeDetails(reason, withValueTarget(event, next), {
    activeThumbIndex: resolved.index,
  })
  emit('valueChange', next, details)
  if (details.isCanceled) return index
  model.value = next
  pendingValues = resolved.values
  setActiveThumb(resolved.index)
  field.onValueChange()
  return resolved.index
}

/** A copy of `event` whose `target` holds `{ value, name }`, for form libraries reading `event.target.value`. */
function withValueTarget(event: Event | undefined, value: SliderValue) {
  if (!event) return event
  const EventConstructor = event.constructor as typeof Event
  const clone = new EventConstructor(event.type, event)
  Object.defineProperty(clone, 'target', {
    writable: true,
    value: { value, name: field.name.value },
  })
  return clone
}

function setActiveThumb(index: number) {
  activeThumbIndex.value = index
  if (index !== -1) lastUsedThumbIndex.value = index
}

const { forwardRef, element: rootEl } = useForwardElement()

watch(
  () => field.disabled.value,
  (disabled) => {
    if (!disabled) return
    // Firefox and Safari keep focus on an input that becomes disabled.
    const active = rootEl.value?.ownerDocument.activeElement
    if (active instanceof HTMLElement && contains(rootEl.value, active)) active.blur()
    setActiveThumb(-1)
  },
  { flush: 'post' },
)

function commitValue(reason: SliderChangeReason, event?: Event) {
  const current = pendingValues ?? values.value
  pendingValues = null
  if (current.length === lastCommitted.length && current.every((v, i) => v === lastCommitted[i])) {
    return
  }
  lastCommitted = current.slice()
  emit('valueCommitted', toModel(current.slice()), { reason, event })
}

const edgeAligned = computed(() => props.thumbAlignment !== 'center')

function positionStyle(percent: number) {
  if (!edgeAligned.value || !thumbSize.value) return `${percent}%`
  return `calc(${percent}% + ${(0.5 - percent / 100) * thumbSize.value}px)`
}

const state = computed<SliderRootState>(() => ({
  ...field.state.value,
  activeThumbIndex: activeThumbIndex.value,
  disabled: isDisabled.value,
  dragging: dragging.value,
  min: props.min,
  max: props.max,
  minStepsBetweenValues: props.minStepsBetweenValues,
  orientation: props.orientation,
  step: props.step,
  values: values.value,
}))

const stateAttrs = computed(() => ({
  ...field.stateAttrs.value,
  ...dataAttrs({
    dragging: dragging.value,
    orientation: props.orientation,
    disabled: isDisabled.value,
  }),
}))

provideSliderRootContext({
  values,
  range,
  min: computed(() => props.min),
  max: computed(() => props.max),
  step: computed(() => props.step),
  largeStep: computed(() => props.largeStep),
  orientation: computed(() => props.orientation),
  disabled: isDisabled,
  form: computed(() => props.form),
  format: computed(() => props.format),
  isRtl: computed(() => direction.value === 'rtl'),
  thumbAlignment: computed(() => props.thumbAlignment),
  thumbSize,
  activeThumbIndex,
  lastUsedThumbIndex,
  setActiveThumb,
  dragging,
  labelId,
  formattedValues,
  state,
  stateAttrs,
  field,
  thumbs: collection.items,
  controlEl,
  setThumbValue,
  commitValue,
  positionStyle,
})

const rootProps = computed(() =>
  mergeProps(
    { id: rootId.value, role: 'group', 'aria-labelledby': labelId.value ?? field.labelId.value },
    stateAttrs.value,
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
