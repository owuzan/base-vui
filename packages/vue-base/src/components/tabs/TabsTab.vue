<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useButton } from '../../internal/button'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps, useId } from '../../utils'
import {
  tabsTabCollection,
  useTabsListContext,
  useTabsRootContext,
  type TabsTabState,
  type TabsValue,
} from './context'

export interface TabsTabProps extends PrimitiveProps {
  /** Value of the tab, matched against the Root value and a Panel's `value`. */
  value: TabsValue
  /** Whether the tab should ignore user interaction. */
  disabled?: boolean
  /** Set to `false` when rendering something other than a native `<button>`. */
  nativeButton?: boolean
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<TabsTabProps>(), { as: 'button', nativeButton: true })

defineSlots<{ default?: (state: TabsTabState) => unknown }>()

const attrs = useAttrs()
const root = useTabsRootContext('Tab')
const list = useTabsListContext('Tab')
const { forwardRef, element } = useForwardElement()
const id = useId(() => attrs.id as string | undefined, 'tab')
const { index } = tabsTabCollection.useCollectionItem(element, () => ({
  value: props.value,
  id: id.value,
  disabled: props.disabled,
}))

const active = computed(() => Object.is(root.value.value, props.value))
const panelId = computed(
  () => root.panels.items.value.find((item) => Object.is(item.data.value, props.value))?.data.id,
)

const buttonProps = useButton({
  disabled: () => props.disabled,
  focusableWhenDisabled: true,
  native: () => props.nativeButton,
  tabIndex: () => list.getTabIndex(index.value),
})

// Secondary presses (context menu, middle click) may focus the tab but must not activate it.
let secondaryPress = false

function onPointerdown(event: PointerEvent) {
  if (active.value || props.disabled) return
  secondaryPress = event.button !== 0
  const doc = (event.currentTarget as HTMLElement).ownerDocument
  const end = () => {
    secondaryPress = false
    doc.removeEventListener('pointerup', end)
    doc.removeEventListener('pointercancel', end)
  }
  doc.addEventListener('pointerup', end)
  doc.addEventListener('pointercancel', end)
}

const state = computed<TabsTabState>(() => ({
  active: active.value,
  disabled: props.disabled,
  orientation: root.orientation.value,
  tabActivationDirection: root.activationDirection.value,
}))

const tabProps = computed(() =>
  mergeProps(
    buttonProps.value,
    {
      id: id.value,
      role: 'tab',
      'aria-selected': active.value ? 'true' : 'false',
      'aria-controls': panelId.value,
      onClick: (event: MouseEvent) => root.select(props.value, 'none', event),
      onFocus: (event: FocusEvent) => {
        list.highlight(index.value, { focus: false })
        if (active.value || props.disabled) return
        if (list.activateOnFocus.value && !secondaryPress) {
          root.select(props.value, 'none', event)
        }
      },
      onPointerdown,
    },
    dataAttrs({
      active: active.value,
      disabled: props.disabled,
      orientation: root.orientation.value,
      activationDirection: root.activationDirection.value,
    }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="tabProps">
    <slot v-bind="state" />
  </Primitive>
</template>
