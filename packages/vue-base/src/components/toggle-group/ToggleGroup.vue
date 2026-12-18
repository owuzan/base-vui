<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'
import { useRovingFocus } from '../../internal/composite'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps, useControllableState } from '../../utils'
import { useOptionalToolbarRootContext } from '../toolbar/context'
import {
  provideToggleGroupContext,
  toggleGroupCollection,
  type ToggleGroupChangeEventDetails,
  type ToggleGroupOrientation,
} from './context'

export interface ToggleGroupProps extends PrimitiveProps {
  /** Values of the pressed toggles (controlled). Use with `v-model`. */
  modelValue?: string[]
  /** Values of the initially pressed toggles (uncontrolled). */
  defaultValue?: string[]
  /** Whether multiple toggles can be pressed at the same time. */
  multiple?: boolean
  /** Whether the group and all its toggles should ignore user interaction. */
  disabled?: boolean
  orientation?: ToggleGroupOrientation
  /** Whether arrow-key focus wraps around at the ends. */
  loopFocus?: boolean
}

export interface ToggleGroupState {
  disabled: boolean
  multiple: boolean
  orientation: ToggleGroupOrientation
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<ToggleGroupProps>(), {
  as: 'div',
  modelValue: undefined,
  defaultValue: () => [],
  orientation: 'horizontal',
  loopFocus: true,
})

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
  valueChange: [value: string[], details: ToggleGroupChangeEventDetails]
}>()

defineSlots<{ default?: (state: ToggleGroupState) => unknown }>()

const attrs = useAttrs()
const toolbar = useOptionalToolbarRootContext()

const value = useControllableState<string[]>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue,
  onChange: (v) => emit('update:modelValue', v),
})

const disabled = computed(() => props.disabled || !!toolbar?.disabled.value)
const orientation = computed(() => props.orientation)

function setGroupValue(
  itemValue: string,
  pressed: boolean,
  details: ToggleGroupChangeEventDetails,
) {
  let next: string[]
  if (props.multiple) {
    next = pressed
      ? [...value.value.filter((v) => v !== itemValue), itemValue]
      : value.value.filter((v) => v !== itemValue)
  } else {
    next = pressed ? [itemValue] : []
  }
  emit('valueChange', next, details)
  if (details.isCanceled) return
  value.value = next
}

let roving: ReturnType<typeof useRovingFocus> | undefined
let getTabIndex: ((index: number) => 0 | -1) | undefined

// Inside a Toolbar, the toolbar owns roving focus for every control, toggles included.
if (!toolbar) {
  const collection = toggleGroupCollection.provideCollection()
  const highlightedIndex = ref(-1)
  roving = useRovingFocus({
    items: () => collection.elements.value,
    highlightedIndex,
    orientation,
    loop: () => props.loopFocus,
  })
  const firstPressed = computed(() =>
    collection.items.value.findIndex(
      (item) => value.value.includes(item.data.value) && !item.element.hasAttribute('disabled'),
    ),
  )
  getTabIndex = (index) => {
    if (highlightedIndex.value < 0 && firstPressed.value >= 0) {
      return index === firstPressed.value ? 0 : -1
    }
    return roving!.getTabIndex(index)
  }
}

provideToggleGroupContext({
  value: computed(() => value.value),
  disabled,
  orientation,
  setGroupValue,
  roving: roving && getTabIndex ? { getTabIndex, highlight: roving.highlight } : undefined,
})

const state = computed<ToggleGroupState>(() => ({
  disabled: disabled.value,
  multiple: props.multiple,
  orientation: props.orientation,
}))

const rootProps = computed(() =>
  mergeProps(
    {
      role: 'group',
      onKeydown: roving ? (event: KeyboardEvent) => roving!.onKeydown(event) : undefined,
    },
    dataAttrs({
      orientation: props.orientation,
      disabled: disabled.value,
      multiple: props.multiple,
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
