<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useHandleTrigger, useRegisteredTrigger, type PopupHandle } from '../../internal/floating'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { usePreviewCardRootContext } from './context'

export interface PreviewCardTriggerProps extends PrimitiveProps {
  id?: string
  /** Handle of the previewCard to open, for triggers rendered outside their `Root`. */
  handle?: PopupHandle<unknown>
  /** Data passed to the `Root` default slot while this trigger is the active one. */
  payload?: unknown
  /** Open delay in ms. */
  delay?: number
  /** Close delay in ms. */
  closeDelay?: number
}

export interface PreviewCardTriggerState {
  open: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<PreviewCardTriggerProps>(), {
  as: 'a',
  delay: 600,
  closeDelay: 300,
})
defineSlots<{ default?: (state: PreviewCardTriggerState) => unknown }>()

const attrs = useAttrs()
const ctx = usePreviewCardRootContext('Trigger')
const { forwardRef, element } = useForwardElement()

useRegisteredTrigger(element, ctx.registerTrigger)
useHandleTrigger(
  ctx.store,
  element,
  () => props.id,
  () => props.payload,
)

// Before mount (and on the server) no trigger owns the popup, as in Base UI.
const isActive = computed(
  () => ctx.open.value && !!element.value && ctx.anchorTrigger.value === element.value,
)

const hoverProps = ctx.hover.triggerProps(() => ({
  delay: props.delay,
  closeDelay: props.closeDelay,
}))
const focusProps = ctx.hover.focusProps(() => ({ delay: props.delay }))

const rootProps = computed(() =>
  mergeProps(
    hoverProps,
    focusProps,
    dataAttrs({ popupOpen: isActive.value }),
    { id: props.id },
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot :open="isActive" />
  </Primitive>
</template>
