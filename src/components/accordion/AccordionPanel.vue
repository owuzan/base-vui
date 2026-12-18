<script setup lang="ts">
import { computed, useAttrs, watchEffect } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { createChangeDetails, dataAttrs, mergeProps, useId } from '../../utils'
import { useCollapsiblePanel } from '../collapsible/useCollapsiblePanel'
import {
  useAccordionItemContext,
  useAccordionRootContext,
  type AccordionPanelState,
} from './context'

export interface AccordionPanelProps extends PrimitiveProps {
  /** Keep the panel in the DOM while closed (hidden). Defaults to the Root setting. */
  keepMounted?: boolean
  /** Use `hidden="until-found"` while closed. Overrides `keepMounted`. Defaults to the Root setting. */
  hiddenUntilFound?: boolean
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<AccordionPanelProps>(), {
  as: 'div',
  keepMounted: undefined,
  hiddenUntilFound: undefined,
})

defineSlots<{ default?: (state: AccordionPanelState) => unknown }>()

const attrs = useAttrs()
const root = useAccordionRootContext('Panel')
const item = useAccordionItemContext('Panel')
const { forwardRef, element } = useForwardElement()

const id = useId(() => attrs.id as string | undefined, 'accordion-panel')
watchEffect(() => {
  item.panelId.value = id.value
})

const { rendered, transitionStatus, panelProps } = useCollapsiblePanel({
  open: item.open,
  element,
  keepMounted: () => props.keepMounted ?? root.keepMounted.value,
  hiddenUntilFound: () => props.hiddenUntilFound ?? root.hiddenUntilFound.value,
  cssVars: { height: '--accordion-panel-height', width: '--accordion-panel-width' },
  onBeforeMatch: (event) =>
    item.setOpen(true, createChangeDetails('none', event, { trigger: undefined })),
})

const state = computed<AccordionPanelState>(() => ({
  ...item.state.value,
  transitionStatus: transitionStatus.value,
}))

const mergedProps = computed(() =>
  mergeProps(
    {
      id: id.value,
      role: 'region',
      'aria-labelledby': item.triggerId.value,
    },
    panelProps.value,
    dataAttrs({
      open: item.open.value,
      orientation: root.orientation.value,
      disabled: item.disabled.value,
      index: item.index.value,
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
