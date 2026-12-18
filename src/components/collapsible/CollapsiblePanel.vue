<script setup lang="ts">
import { computed, useAttrs, watchEffect } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { createChangeDetails, dataAttrs, mergeProps } from '../../utils'
import { useCollapsibleContext, type CollapsibleRootState } from './context'
import { useCollapsiblePanel } from './useCollapsiblePanel'

export interface CollapsiblePanelProps extends PrimitiveProps {
  /** Keep the panel in the DOM while closed (hidden). */
  keepMounted?: boolean
  /** Use `hidden="until-found"` so find-in-page can reveal and open the panel. Overrides `keepMounted`. */
  hiddenUntilFound?: boolean
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<CollapsiblePanelProps>(), { as: 'div' })

defineSlots<{ default?: (state: CollapsibleRootState) => unknown }>()

const attrs = useAttrs()
const context = useCollapsibleContext('Panel')
const { forwardRef, element } = useForwardElement()

watchEffect(() => {
  if (typeof attrs.id === 'string' && attrs.id) context.panelId.value = attrs.id
})

const { rendered, transitionStatus, panelProps } = useCollapsiblePanel({
  open: context.open,
  element,
  keepMounted: () => props.keepMounted,
  hiddenUntilFound: () => props.hiddenUntilFound,
  cssVars: { height: '--collapsible-panel-height', width: '--collapsible-panel-width' },
  onBeforeMatch: (event) =>
    context.setOpen(true, createChangeDetails('none', event, { trigger: undefined })),
})

watchEffect(() => {
  context.transitionStatus.value = transitionStatus.value
})

const state = computed<CollapsibleRootState>(() => ({
  open: context.open.value,
  disabled: context.disabled.value,
  transitionStatus: transitionStatus.value,
}))

const mergedProps = computed(() =>
  mergeProps(
    { id: context.panelId.value },
    panelProps.value,
    dataAttrs({
      open: context.open.value,
      closed: !context.open.value,
      disabled: context.disabled.value,
    }),
    attrs,
  ),
)
</script>

<template>
  <Primitive v-if="rendered" :ref="forwardRef" :as="as" :as-child="asChild" v-bind="mergedProps">
    <slot v-bind="state" />
  </Primitive>
</template>
