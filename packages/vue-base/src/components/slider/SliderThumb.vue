<script setup lang="ts">
import { computed, onScopeDispose, shallowRef, useAttrs, watch } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import {
  contains,
  dataAttrs,
  getDecimalPrecision,
  mergeProps,
  roundToPrecision,
  roundValueToStep,
  useId,
  valueToPercent,
  visuallyHidden,
} from '../../utils'
import { SliderThumbCollection, useSliderRootContext, type SliderThumbState } from './context'

export interface SliderThumbProps extends PrimitiveProps {
  /** Position of the thumb in the value array. Defaults to the DOM order. */
  index?: number
  disabled?: boolean
  /** Id of the nested input. A single-thumb slider defaults to the `Field` control id; range thumbs get generated ids. */
  inputId?: string
  /** Returns the `aria-label` of the nested input. */
  getAriaLabel?: (index: number) => string
  /** Returns the `aria-valuetext` of the nested input. */
  getAriaValueText?: (formattedValue: string, value: number, index: number) => string
  ariaLabel?: string
  ariaLabelledby?: string
  ariaValuetext?: string
  tabIndex?: number
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<SliderThumbProps>(), {
  as: 'div',
  index: undefined,
  inputId: undefined,
  getAriaLabel: undefined,
  getAriaValueText: undefined,
  ariaLabel: undefined,
  ariaLabelledby: undefined,
  ariaValuetext: undefined,
  tabIndex: undefined,
})

const emit = defineEmits<{
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
  keydown: [event: KeyboardEvent]
}>()

defineSlots<{ default?: (state: SliderThumbState) => unknown }>()

const attrs = useAttrs()
const ctx = useSliderRootContext('Thumb')
const { forwardRef, element } = useForwardElement()
const input = shallowRef<HTMLInputElement | null>(null)
const generatedId = useId(() => props.inputId, 'base-ui-slider-thumb')
const disabled = computed(() => ctx.disabled.value || !!props.disabled)

const inputId = computed(() => {
  if (props.inputId) return props.inputId
  return ctx.values.value.length > 1 ? generatedId.value : ctx.field.id.value
})

const { index: domIndex } = SliderThumbCollection.useCollectionItem(element, () => ({
  input: input.value,
  inputId: () => inputId.value,
  disabled: disabled.value,
}))

const index = computed(() => props.index ?? Math.max(domIndex.value, 0))
const value = computed(() => ctx.values.value[index.value] ?? ctx.min.value)
const percent = computed(() => valueToPercent(value.value, ctx.min.value, ctx.max.value))
const vertical = computed(() => ctx.orientation.value === 'vertical')
const active = computed(() => ctx.activeThumbIndex.value === index.value)

let observer: ResizeObserver | undefined
watch(
  element,
  (el) => {
    observer?.disconnect()
    if (!el || typeof ResizeObserver === 'undefined') return
    const measure = () => {
      ctx.thumbSize.value = vertical.value ? el.offsetHeight : el.offsetWidth
    }
    measure()
    observer = new ResizeObserver(measure)
    observer.observe(el)
  },
  { immediate: true },
)
onScopeDispose(() => observer?.disconnect())

function onKeydown(event: KeyboardEvent) {
  emit('keydown', event)
  if (disabled.value || event.defaultPrevented) return
  const min = ctx.min.value
  const max = ctx.max.value
  const step = event.shiftKey ? ctx.largeStep.value : ctx.step.value
  const increase = vertical.value || !ctx.isRtl.value ? 1 : -1
  let next: number | undefined
  switch (event.key) {
    case 'ArrowUp':
      next = value.value + step
      break
    case 'ArrowDown':
      next = value.value - step
      break
    case 'ArrowRight':
      next = value.value + step * increase
      break
    case 'ArrowLeft':
      next = value.value - step * increase
      break
    case 'PageUp':
      next = value.value + ctx.largeStep.value
      break
    case 'PageDown':
      next = value.value - ctx.largeStep.value
      break
    case 'Home':
      next = min
      break
    case 'End':
      next = max
      break
    default:
      return
  }
  // Arrow, Home and End keys stay inside the slider when it is nested in a composite widget.
  if (!event.key.startsWith('Page')) event.stopPropagation()
  event.preventDefault()
  const snapped = event.key === 'Home' || event.key === 'End' ? next : snap(next)
  ctx.setActiveThumb(index.value)
  restoreFocusVisible(event.currentTarget as HTMLInputElement)
  ctx.setThumbValue(index.value, snapped, 'keyboard', event, 'none')
  ctx.commitValue('keyboard', event)
}

let restoringFocusVisible = false

/** Shows `:focus-visible` after keyboard interaction, even when a pointer focused the thumb. */
function restoreFocusVisible(el: HTMLInputElement) {
  if (el.matches(':focus-visible')) return
  restoringFocusVisible = true
  el.blur()
  el.focus({ preventScroll: true, focusVisible: true } as Parameters<HTMLElement['focus']>[0])
  restoringFocusVisible = false
}

function snap(next: number) {
  const step = ctx.step.value
  return roundToPrecision(
    roundValueToStep(next, step, ctx.min.value),
    Math.max(getDecimalPrecision(step), getDecimalPrecision(ctx.min.value)),
  )
}

function onChange(event: Event) {
  if (disabled.value) return
  const next = Number((event.currentTarget as HTMLInputElement).value)
  ctx.setThumbValue(index.value, next, 'input-change', event, 'none')
  ctx.commitValue('input-change', event)
}

function onFocus(event: FocusEvent) {
  ctx.field.onFocus()
  ctx.setActiveThumb(index.value)
  if (!restoringFocusVisible) emit('focus', event)
}

function onBlur(event: FocusEvent) {
  if (restoringFocusVisible) return
  ctx.setActiveThumb(-1)
  emit('blur', event)
  // Moving between thumbs of the same slider is not a field blur.
  const next = event.relatedTarget as Node | null
  if (next && ctx.thumbs.value.some((thumb) => contains(thumb.element, next))) return
  ctx.field.onBlur()
}

const ariaValueText = computed(() => {
  const formatted = ctx.formattedValues.value[index.value] ?? ''
  if (props.getAriaValueText) return props.getAriaValueText(formatted, value.value, index.value)
  if (props.ariaValuetext) return props.ariaValuetext
  if (ctx.values.value.length === 2)
    return `${formatted} ${index.value === 0 ? 'start' : 'end'} range`
  return ctx.format.value ? formatted : undefined
})

const ariaLabel = computed(() => props.getAriaLabel?.(index.value) ?? props.ariaLabel)

const inputProps = computed<Record<string, unknown>>(() => {
  const { controlProps } = ctx.field
  return {
    id: inputId.value,
    type: 'range',
    name: ctx.field.name.value,
    form: ctx.form.value,
    min: ctx.min.value,
    max: ctx.max.value,
    step: ctx.step.value,
    value: value.value,
    disabled: disabled.value || undefined,
    tabindex: props.tabIndex,
    'aria-label': ariaLabel.value,
    'aria-labelledby': ariaLabel.value
      ? undefined
      : (props.ariaLabelledby ?? ctx.labelId.value ?? controlProps.value['aria-labelledby']),
    'aria-describedby': controlProps.value['aria-describedby'],
    'aria-invalid': controlProps.value['aria-invalid'],
    'aria-valuenow': value.value,
    'aria-valuetext': ariaValueText.value,
    'aria-orientation': ctx.orientation.value,
    // Sized like the thumb so VoiceOver's focus ring matches it.
    style: {
      ...visuallyHidden,
      top: 0,
      width: '100%',
      height: '100%',
      writingMode: vertical.value ? (ctx.isRtl.value ? 'vertical-rl' : 'vertical-lr') : undefined,
    },
    onKeydown,
    onInput: onChange,
    onChange,
    onFocus,
    onBlur,
  }
})

const state = computed<SliderThumbState>(() => ({ ...ctx.state.value, index: index.value }))

const zIndex = computed(() => {
  const range = ctx.values.value.length > 1
  if (active.value) return range ? 2 : 1
  return range && ctx.lastUsedThumbIndex.value === index.value ? 1 : undefined
})

const thumbProps = computed(() => {
  const position = ctx.positionStyle(percent.value)
  let style: Record<string, unknown>
  // `min === max` has no valid position.
  if (ctx.min.value === ctx.max.value) {
    style = { ...visuallyHidden }
  } else if (vertical.value) {
    style = { position: 'absolute', left: '50%', bottom: position, translate: '-50% 50%' }
  } else {
    style = {
      position: 'absolute',
      insetInlineStart: position,
      top: '50%',
      translate: `${ctx.isRtl.value ? '50%' : '-50%'} -50%`,
    }
  }
  return mergeProps(
    { style: { ...style, zIndex: zIndex.value } },
    ctx.stateAttrs.value,
    dataAttrs({ index: index.value, disabled: disabled.value }),
    attrs,
  )
})

defineExpose({ input })
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="thumbProps">
    <slot v-bind="state" />
    <input ref="input" v-bind="inputProps" />
  </Primitive>
</template>
