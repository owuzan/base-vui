<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { usePortalKeepMounted } from '../../internal/portal'
import type { TransitionStatus } from '../../internal/transition'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { useDialogRootContext } from './context'

export type DialogViewportProps = PrimitiveProps

export interface DialogViewportState {
  open: boolean
  transitionStatus: TransitionStatus
  nested: boolean
  nestedDialogOpen: boolean
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<DialogViewportProps>(), { as: 'div' })
defineSlots<{ default?: (state: DialogViewportState) => unknown }>()
const attrs = useAttrs()
const context = useDialogRootContext('Viewport')
const keepMounted = usePortalKeepMounted()
const { forwardRef, element } = useForwardElement()
defineExpose({ element })

const state = computed<DialogViewportState>(() => ({
  open: context.open.value,
  transitionStatus: context.transitionStatus.value,
  nested: context.nested.value,
  nestedDialogOpen: context.nestedOpenDialogCount.value > 0,
}))
const rootProps = computed(() =>
  mergeProps(
    {
      role: 'presentation',
      hidden: !context.mounted.value || undefined,
      style: { pointerEvents: context.open.value ? undefined : 'none' },
    },
    dataAttrs({
      open: state.value.open,
      closed: !state.value.open,
      nested: state.value.nested,
      nestedDialogOpen: state.value.nestedDialogOpen,
    }),
    context.transitionAttrs.value,
    attrs,
  ),
)
</script>

<template>
  <Primitive
    v-if="context.mounted.value || keepMounted"
    :ref="forwardRef"
    :as="as"
    :as-child="asChild"
    v-bind="rootProps"
  >
    <slot v-bind="state" />
  </Primitive>
</template>
