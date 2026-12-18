<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { useTransitionStatus } from '../../internal/transition'
import { dataAttrs, mergeProps, useId } from '../../utils'
import {
  tabsPanelCollection,
  useTabsRootContext,
  type TabsPanelState,
  type TabsValue,
} from './context'

export interface TabsPanelProps extends PrimitiveProps {
  /** Shown when the tab with the same value is active. */
  value: TabsValue
  /** Keep the panel in the DOM while hidden. */
  keepMounted?: boolean
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<TabsPanelProps>(), { as: 'div' })

defineSlots<{ default?: (state: TabsPanelState) => unknown }>()

const attrs = useAttrs()
const root = useTabsRootContext('Panel')
const { forwardRef, element } = useForwardElement()
const id = useId(() => attrs.id as string | undefined, 'tab-panel')
const { index } = tabsPanelCollection.useCollectionItem(element, () => ({
  value: props.value,
  id: id.value,
}))

const open = computed(() => Object.is(root.value.value, props.value))
const { mounted, transitionStatus, transitionAttrs } = useTransitionStatus(open, element)

const tab = computed(() =>
  root.tabs.items.value.find((item) => Object.is(item.data.value, props.value)),
)

const state = computed<TabsPanelState>(() => ({
  hidden: !open.value,
  transitionStatus: transitionStatus.value,
  index: index.value,
  orientation: root.orientation.value,
  tabActivationDirection: root.activationDirection.value,
}))

const panelProps = computed(() =>
  mergeProps(
    {
      id: id.value,
      role: 'tabpanel',
      tabindex: open.value ? 0 : -1,
      hidden: mounted.value ? undefined : true,
      inert: open.value ? undefined : '',
      'aria-labelledby': tab.value?.data.id,
    },
    transitionAttrs.value,
    dataAttrs({
      hidden: !open.value,
      index: index.value,
      orientation: root.orientation.value,
      activationDirection: root.activationDirection.value,
    }),
    attrs,
  ),
)
</script>

<template>
  <Primitive
    v-if="mounted || keepMounted"
    :ref="forwardRef"
    :as="as"
    :as-child="asChild"
    v-bind="panelProps"
  >
    <slot v-bind="state" />
  </Primitive>
</template>
