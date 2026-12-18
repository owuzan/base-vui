<script setup lang="ts">
import { computed, onMounted, ref, shallowRef, useAttrs, watch } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { createChangeDetails, dataAttrs, mergeProps, useControllableState } from '../../utils'
import {
  provideTabsRootContext,
  tabsPanelCollection,
  tabsTabCollection,
  type TabsActivationDirection,
  type TabsChangeEventDetails,
  type TabsChangeReason,
  type TabsOrientation,
  type TabsRootState,
  type TabsValue,
} from './context'

export interface TabsRootProps extends PrimitiveProps {
  /** Value of the active tab (`v-model`). `null` means no tab is active. */
  modelValue?: TabsValue
  /** Initially active tab when uncontrolled. Defaults to `0`. */
  defaultValue?: TabsValue
  /** Layout flow direction of the tabs. */
  orientation?: TabsOrientation
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<TabsRootProps>(), {
  as: 'div',
  modelValue: undefined,
  defaultValue: undefined,
  orientation: 'horizontal',
})

const emit = defineEmits<{
  'update:modelValue': [value: TabsValue]
  valueChange: [value: TabsValue, details: TabsChangeEventDetails]
}>()

defineSlots<{ default?: (state: TabsRootState) => unknown }>()

const attrs = useAttrs()
const isControlled = () => props.modelValue !== undefined
const initialDefaultValue = props.defaultValue

const value = useControllableState<TabsValue>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue === undefined ? 0 : props.defaultValue,
  onChange: (next) => emit('update:modelValue', next),
})

const tabs = tabsTabCollection.provideCollection()
const panels = tabsPanelCollection.provideCollection()
const listElement = shallowRef<HTMLElement | null>(null)
const activationDirection = ref<TabsActivationDirection>('none')

const findTab = (target: TabsValue) =>
  tabs.items.value.find((item) => Object.is(item.data.value, target))

function getDirection(previous: TabsValue, next: TabsValue): TabsActivationDirection {
  const from = findTab(previous)?.element.getBoundingClientRect()
  const to = findTab(next)?.element.getBoundingClientRect()
  if (!from || !to) return 'none'
  if (props.orientation === 'horizontal') {
    return to.left > from.left ? 'right' : to.left < from.left ? 'left' : 'none'
  }
  return to.top > from.top ? 'down' : to.top < from.top ? 'up' : 'none'
}

function select(next: TabsValue, reason: TabsChangeReason, event?: Event) {
  if (Object.is(next, value.value)) return
  const direction = getDirection(value.value, next)
  const details: TabsChangeEventDetails = createChangeDetails(
    reason,
    event ?? new Event('base-ui'),
    {
      activationDirection: direction,
    },
  )
  emit('valueChange', next, details)
  if (details.isCanceled) return
  value.value = next
}

let automaticChange = false
watch(
  value,
  (next, previous) => {
    activationDirection.value = automaticChange ? 'none' : getDirection(previous, next)
  },
  { flush: 'sync' },
)

// Mirrors Base UI: uncontrolled roots fall back off disabled/missing tabs and notify once with
// 'initial' when no defaultValue was given. Automatic changes are committed before emitting,
// so cancel() has no effect on them.
let shouldNotifyInitial = props.defaultValue === undefined
let shouldHonorDisabledDefault = props.defaultValue !== undefined
let lastKnownTab: HTMLElement | undefined

function notifyAutomatic(next: TabsValue, reason: TabsChangeReason) {
  emit(
    'valueChange',
    next,
    createChangeDetails(reason, new Event('base-ui'), { activationDirection: 'none' }),
  )
}

function commitAutomatic(next: TabsValue, reason: TabsChangeReason) {
  automaticChange = true
  value.value = next
  automaticChange = false
  notifyAutomatic(next, reason)
  shouldNotifyInitial = false
}

function reconcileSelection() {
  if (isControlled()) return
  const items = tabs.items.value
  if (items.length === 0) {
    if (value.value !== null && lastKnownTab && !lastKnownTab.isConnected) {
      commitAutomatic(null, 'missing')
    }
    return
  }
  lastKnownTab = items[0].element

  const selected = findTab(value.value)
  const selectionIsDisabled = !!selected?.data.disabled
  const selectionIsMissing = !selected && value.value !== null

  if (!selectionIsDisabled && Object.is(value.value, initialDefaultValue)) {
    shouldHonorDisabledDefault = false
  }
  if (
    shouldHonorDisabledDefault &&
    selectionIsDisabled &&
    Object.is(value.value, initialDefaultValue)
  ) {
    return
  }

  if (selectionIsDisabled || selectionIsMissing) {
    const fallback = items.find((item) => !item.data.disabled)?.data.value ?? null
    if (Object.is(value.value, fallback)) {
      shouldNotifyInitial = false
      return
    }
    const reason: TabsChangeReason = shouldNotifyInitial
      ? 'initial'
      : selectionIsDisabled
        ? 'disabled'
        : 'missing'
    commitAutomatic(fallback, reason)
    return
  }

  if (shouldNotifyInitial && selected) {
    notifyAutomatic(value.value, 'initial')
    shouldNotifyInitial = false
  }
}

onMounted(() => {
  reconcileSelection()
  watch(
    () => [
      value.value,
      isControlled(),
      tabs.items.value.map((item) => [item.element, item.data.value, item.data.disabled]),
    ],
    reconcileSelection,
    { flush: 'post' },
  )
})

provideTabsRootContext({
  value,
  orientation: computed(() => props.orientation),
  activationDirection,
  tabs,
  panels,
  listElement,
  select,
})

const state = computed<TabsRootState>(() => ({
  value: value.value,
  orientation: props.orientation,
  tabActivationDirection: activationDirection.value,
}))

const rootProps = computed(() =>
  mergeProps(
    dataAttrs({
      orientation: props.orientation,
      activationDirection: activationDirection.value,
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
