<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps, useControllableState } from '../../utils'
import {
  accordionItemCollection,
  provideAccordionRootContext,
  type AccordionChangeEventDetails,
  type AccordionOrientation,
  type AccordionRootState,
  type AccordionValue,
} from './context'

export interface AccordionRootProps extends PrimitiveProps {
  /** Values of the expanded items (`v-model`). */
  modelValue?: AccordionValue
  /** Initially expanded items when uncontrolled. */
  defaultValue?: AccordionValue
  /** Whether multiple items can be open at the same time. */
  multiple?: boolean
  /** Whether the component should ignore user interaction. */
  disabled?: boolean
  /** @deprecated No longer affects keyboard focus behavior; only sets `data-orientation`. */
  orientation?: AccordionOrientation
  /** @deprecated No longer affects keyboard focus behavior. */
  loopFocus?: boolean
  /** Keep closed panels in the DOM (hidden). */
  keepMounted?: boolean
  /** Use `hidden="until-found"` on closed panels. Overrides `keepMounted`. */
  hiddenUntilFound?: boolean
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<AccordionRootProps>(), {
  as: 'div',
  modelValue: undefined,
  defaultValue: () => [],
  orientation: 'vertical',
  loopFocus: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: AccordionValue]
  valueChange: [value: AccordionValue, details: AccordionChangeEventDetails]
}>()

defineSlots<{ default?: (state: AccordionRootState) => unknown }>()

const attrs = useAttrs()

const value = useControllableState<AccordionValue>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue,
  onChange: (next) => emit('update:modelValue', next),
})

accordionItemCollection.provideCollection()

provideAccordionRootContext({
  value,
  disabled: computed(() => props.disabled),
  orientation: computed(() => props.orientation),
  keepMounted: computed(() => props.keepMounted),
  hiddenUntilFound: computed(() => props.hiddenUntilFound),
  setItemOpen: (itemValue, open, details) => {
    const current = value.value
    let next: AccordionValue
    if (props.multiple) {
      next = open ? [...current, itemValue] : current.filter((v) => !Object.is(v, itemValue))
    } else {
      next = open ? [itemValue] : []
    }
    emit('valueChange', next, details)
    if (details.isCanceled) return
    value.value = next
  },
})

const state = computed<AccordionRootState>(() => ({
  value: value.value,
  disabled: props.disabled,
  orientation: props.orientation,
}))

const rootProps = computed(() =>
  mergeProps(dataAttrs({ orientation: props.orientation, disabled: props.disabled }), attrs),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
