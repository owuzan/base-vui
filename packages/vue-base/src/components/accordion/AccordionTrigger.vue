<script setup lang="ts">
import { computed, useAttrs, watchEffect } from 'vue'
import { useButton } from '../../internal/button'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { createChangeDetails, dataAttrs, mergeProps, useId } from '../../utils'
import { useAccordionItemContext, type AccordionItemState } from './context'

export interface AccordionTriggerProps extends PrimitiveProps {
  /** Set to `false` when rendering something other than a native `<button>`. */
  nativeButton?: boolean
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<AccordionTriggerProps>(), {
  as: 'button',
  nativeButton: true,
})

defineSlots<{ default?: (state: AccordionItemState) => unknown }>()

const attrs = useAttrs()
const item = useAccordionItemContext('Trigger')

const id = useId(() => attrs.id as string | undefined, 'accordion-trigger')
watchEffect(() => {
  item.triggerId.value = id.value
})

const buttonProps = useButton({
  disabled: item.disabled,
  native: () => props.nativeButton,
})

const state = item.state

const triggerProps = computed(() =>
  mergeProps(
    buttonProps.value,
    {
      id: id.value,
      'aria-expanded': item.open.value ? 'true' : 'false',
      'aria-controls': item.open.value ? item.panelId.value : undefined,
      onClick: (event: MouseEvent) =>
        item.setOpen(!item.open.value, createChangeDetails('trigger-press', event)),
    },
    dataAttrs({
      panelOpen: item.open.value,
      disabled: item.disabled.value,
      index: item.index.value,
    }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="triggerProps">
    <slot v-bind="state" />
  </Primitive>
</template>
