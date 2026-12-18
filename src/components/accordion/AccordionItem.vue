<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps, useId } from '../../utils'
import {
  accordionItemCollection,
  provideAccordionItemContext,
  useAccordionRootContext,
  type AccordionChangeEventDetails,
  type AccordionItemState,
} from './context'

export interface AccordionItemProps extends PrimitiveProps {
  /** Identifies the item in the Root value. Generated when omitted. */
  value?: unknown
  /** Whether the item should ignore user interaction. */
  disabled?: boolean
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<AccordionItemProps>(), { as: 'div', value: undefined })

const emit = defineEmits<{
  openChange: [open: boolean, details: AccordionChangeEventDetails]
}>()

defineSlots<{ default?: (state: AccordionItemState) => unknown }>()

const attrs = useAttrs()
const root = useAccordionRootContext('Item')
const { forwardRef, element } = useForwardElement()
const { index } = accordionItemCollection.useCollectionItem(element, () => undefined)

const generatedValue = useId(undefined, 'accordion-item')
const itemValue = computed(() => (props.value === undefined ? generatedValue.value : props.value))
const open = computed(() => root.value.value.some((v) => Object.is(v, itemValue.value)))
const disabled = computed(() => root.disabled.value || props.disabled)

const state = computed<AccordionItemState>(() => ({
  value: root.value.value,
  orientation: root.orientation.value,
  open: open.value,
  hidden: !open.value,
  disabled: disabled.value,
  index: index.value,
}))

provideAccordionItemContext({
  open,
  disabled,
  index,
  triggerId: ref(),
  panelId: ref(),
  state,
  setOpen: (next, details) => {
    if (next === open.value) return
    emit('openChange', next, details)
    if (details.isCanceled) return
    root.setItemOpen(itemValue.value, next, details)
  },
})

const itemProps = computed(() =>
  mergeProps(dataAttrs({ open: open.value, disabled: disabled.value, index: index.value }), attrs),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="itemProps">
    <slot v-bind="state" />
  </Primitive>
</template>
