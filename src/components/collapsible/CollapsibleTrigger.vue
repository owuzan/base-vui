<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useButton } from '../../internal/button'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { createChangeDetails, dataAttrs, mergeProps } from '../../utils'
import { useCollapsibleContext, type CollapsibleTriggerState } from './context'

export interface CollapsibleTriggerProps extends PrimitiveProps {
  /** Set to `false` when rendering something other than a native `<button>`. */
  nativeButton?: boolean
  /** Disables this trigger. Defaults to the Root's `disabled`. */
  disabled?: boolean
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<CollapsibleTriggerProps>(), {
  as: 'button',
  nativeButton: true,
  disabled: undefined,
})

defineSlots<{ default?: (state: CollapsibleTriggerState) => unknown }>()

const attrs = useAttrs()
const context = useCollapsibleContext('Trigger')

const disabled = computed(() => props.disabled ?? context.disabled.value)

const buttonProps = useButton({
  disabled,
  native: () => props.nativeButton,
})

const state = computed<CollapsibleTriggerState>(() => ({
  open: context.open.value,
  disabled: disabled.value,
  transitionStatus: context.transitionStatus.value,
}))

const triggerProps = computed(() =>
  mergeProps(
    buttonProps.value,
    {
      'aria-expanded': context.open.value ? 'true' : 'false',
      'aria-controls': context.open.value ? context.panelId.value : undefined,
      onClick: (event: MouseEvent) =>
        context.setOpen(!context.open.value, createChangeDetails('trigger-press', event)),
    },
    dataAttrs({ panelOpen: context.open.value, disabled: disabled.value }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="triggerProps">
    <slot v-bind="state" />
  </Primitive>
</template>
