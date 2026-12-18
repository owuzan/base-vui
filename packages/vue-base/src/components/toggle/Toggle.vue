<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useButton } from '../../internal/button'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import {
  createChangeDetails,
  dataAttrs,
  mergeProps,
  useControllableState,
  useId,
  type ChangeDetails,
} from '../../utils'
import { toggleGroupCollection, useToggleGroupContext } from '../toggle-group/context'

export interface ToggleProps extends PrimitiveProps {
  /** Whether the toggle is pressed (controlled). Use with `v-model:pressed`. */
  pressed?: boolean
  /** Whether the toggle is initially pressed (uncontrolled). */
  defaultPressed?: boolean
  /** Whether the toggle should ignore user interaction. */
  disabled?: boolean
  /** Identifies the toggle inside a `ToggleGroup`. */
  value?: string
  /** Set to `false` when rendering something other than a native `<button>`. */
  nativeButton?: boolean
}

export interface ToggleState {
  pressed: boolean
  disabled: boolean
}

export type ToggleChangeEventReason = 'none'

export type ToggleChangeEventDetails = ChangeDetails<ToggleChangeEventReason>

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<ToggleProps>(), {
  as: 'button',
  pressed: undefined,
  defaultPressed: false,
  value: undefined,
  nativeButton: true,
})

const emit = defineEmits<{
  'update:pressed': [pressed: boolean]
  pressedChange: [pressed: boolean, details: ToggleChangeEventDetails]
}>()

defineSlots<{ default?: (state: ToggleState) => unknown }>()

const attrs = useAttrs()
const group = useToggleGroupContext()
const { forwardRef, element } = useForwardElement()
const generatedValue = useId(undefined, 'toggle')
const value = computed(() => props.value ?? generatedValue.value)

const ownPressed = useControllableState({
  prop: () => props.pressed,
  defaultProp: props.defaultPressed,
  onChange: (v) => emit('update:pressed', v),
})

const isPressed = computed(() =>
  group ? group.value.value.includes(value.value) : ownPressed.value,
)
const disabled = computed(() => props.disabled || !!group?.disabled.value)

const { index } = toggleGroupCollection.useCollectionItem(element, () => ({ value: value.value }))
const roving = group?.roving

const buttonProps = useButton({
  disabled,
  native: () => props.nativeButton,
  tabIndex: () => (roving ? roving.getTabIndex(index.value) : undefined),
})

function onClick(event: MouseEvent) {
  if (disabled.value) return
  const next = !isPressed.value
  const details = createChangeDetails('none', event)
  emit('pressedChange', next, details)
  if (details.isCanceled) return
  if (group) group.setGroupValue(value.value, next, details)
  else ownPressed.value = next
}

const state = computed<ToggleState>(() => ({ pressed: isPressed.value, disabled: disabled.value }))

const rootProps = computed(() =>
  mergeProps(
    buttonProps.value,
    {
      'aria-pressed': isPressed.value,
      onClick,
      onFocus: roving ? () => roving.highlight(index.value, { focus: false }) : undefined,
    },
    dataAttrs({ pressed: isPressed.value, disabled: disabled.value }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
