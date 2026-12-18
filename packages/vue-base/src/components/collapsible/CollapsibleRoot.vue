<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import type { TransitionStatus } from '../../internal/transition'
import { dataAttrs, mergeProps, useControllableState, useId } from '../../utils'
import {
  provideCollapsibleContext,
  type CollapsibleChangeEventDetails,
  type CollapsibleRootState,
} from './context'

export interface CollapsibleRootProps extends PrimitiveProps {
  /** Controlled open state (`v-model:open`). */
  open?: boolean
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean
  /** Whether the component should ignore user interaction. */
  disabled?: boolean
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<CollapsibleRootProps>(), {
  as: 'div',
  open: undefined,
  defaultOpen: false,
})

const emit = defineEmits<{
  'update:open': [open: boolean]
  openChange: [open: boolean, details: CollapsibleChangeEventDetails]
}>()

defineSlots<{ default?: (state: CollapsibleRootState) => unknown }>()

const attrs = useAttrs()

const open = useControllableState({
  prop: () => props.open,
  defaultProp: props.defaultOpen,
  onChange: (value) => emit('update:open', value),
})

const disabled = computed(() => props.disabled)
const transitionStatus = ref<TransitionStatus>(undefined)

provideCollapsibleContext({
  open,
  disabled,
  panelId: ref(useId(undefined, 'collapsible-panel').value),
  transitionStatus,
  setOpen: (value, details) => {
    if (value === open.value) return
    emit('openChange', value, details)
    if (details.isCanceled) return
    open.value = value
  },
})

const state = computed<CollapsibleRootState>(() => ({
  open: open.value,
  disabled: props.disabled,
  transitionStatus: transitionStatus.value,
}))

const rootProps = computed(() =>
  mergeProps(
    dataAttrs({
      open: open.value,
      closed: !open.value,
      disabled: props.disabled,
      startingStyle: transitionStatus.value === 'starting',
      endingStyle: transitionStatus.value === 'ending',
    }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
