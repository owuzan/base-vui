<script setup lang="ts">
import { computed, ref, useAttrs, watch } from 'vue'
import { useRovingFocus } from '../../internal/composite'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { contains, dataAttrs, mergeProps } from '../../utils'
import { provideTabsListContext, useTabsRootContext, type TabsRootState } from './context'

export interface TabsListProps extends PrimitiveProps {
  /** Activate a tab as soon as it receives focus through arrow keys. */
  activateOnFocus?: boolean
  /** Whether arrow-key focus wraps around at the ends. */
  loopFocus?: boolean
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<TabsListProps>(), { as: 'div', loopFocus: true })

defineSlots<{ default?: (state: TabsRootState) => unknown }>()

const attrs = useAttrs()
const root = useTabsRootContext('List')
const { forwardRef, element } = useForwardElement(root.listElement)

const selectedIndex = computed(() =>
  root.tabs.items.value.findIndex((item) => Object.is(item.data.value, root.value.value)),
)
// A disabled selected tab never takes the tab stop, so keyboard focus stays on an enabled tab.
const restingIndex = (): number | undefined => {
  const index = selectedIndex.value
  return root.tabs.items.value[index]?.data.disabled ? undefined : index
}
const highlightedIndex = ref(restingIndex() ?? -1)
watch(selectedIndex, () => {
  const index = restingIndex()
  if (index !== undefined) highlightedIndex.value = index
})

const roving = useRovingFocus({
  items: () => root.tabs.elements.value,
  highlightedIndex,
  orientation: root.orientation,
  loop: () => props.loopFocus,
  skipDisabled: false,
})

provideTabsListContext({
  activateOnFocus: computed(() => props.activateOnFocus),
  getTabIndex: roving.getTabIndex,
  highlight: roving.highlight,
})

const state = computed<TabsRootState>(() => ({
  value: root.value.value,
  orientation: root.orientation.value,
  tabActivationDirection: root.activationDirection.value,
}))

const listProps = computed(() =>
  mergeProps(
    {
      role: 'tablist',
      'aria-orientation': root.orientation.value === 'vertical' ? 'vertical' : undefined,
      onKeydown: (event: KeyboardEvent) => {
        if (
          event.target instanceof HTMLElement &&
          root.tabs.elements.value.includes(event.target)
        ) {
          roving.onKeydown(event)
        }
      },
      onFocusout: (event: FocusEvent) => {
        if (!contains(element.value, event.relatedTarget as Node | null)) {
          const index = restingIndex()
          if (index !== undefined) highlightedIndex.value = index
        }
      },
    },
    dataAttrs({
      orientation: root.orientation.value,
      activationDirection: root.activationDirection.value,
    }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="listProps">
    <slot v-bind="state" />
  </Primitive>
</template>
