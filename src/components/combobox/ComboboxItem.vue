<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps, useId } from '../../utils'
import {
  itemCollection,
  provideComboboxItemContext,
  useComboboxRootContext,
  type ComboboxItemValue,
} from './context'

export interface ComboboxItemProps extends PrimitiveProps {
  /** The item this option represents. */
  value?: ComboboxItemValue
  /** Index among the filtered items. Used when the Root is `virtualized`, read from the DOM otherwise. */
  index?: number
  disabled?: boolean
  /** Set to `true` when rendering a native `<button>`. */
  nativeButton?: boolean
  id?: string
}

export interface ComboboxItemState {
  disabled: boolean
  selected: boolean
  highlighted: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ComboboxItemProps>(), { as: 'div', value: null })
defineSlots<{ default?: (state: ComboboxItemState) => unknown }>()

const attrs = useAttrs()
const ctx = useComboboxRootContext('Item')
const { forwardRef, element } = useForwardElement()
const id = useId(() => props.id, 'combobox-item')
const disabled = computed(() => !!props.disabled)
const virtualIndex = computed(() => {
  if (!ctx.virtualized.value) return undefined
  if (props.index !== undefined) return props.index
  return ctx.flatFilteredValues.value.findIndex((value) => ctx.isEqual(value, props.value))
})
const { index: domIndex } = itemCollection.useCollectionItem(element, () => ({
  value: props.value,
  disabled: disabled.value,
  index: virtualIndex.value,
}))
const itemIndex = computed(() => virtualIndex.value ?? domIndex.value)

const visible = computed(() => ctx.itemMatches(props.value))
const selected = computed(() => ctx.variant === 'combobox' && ctx.isSelected(props.value))
const highlighted = computed(
  () => itemIndex.value >= 0 && itemIndex.value === ctx.highlightedIndex.value,
)
provideComboboxItemContext({ selected })

const state = computed(
  () =>
    ({
      disabled: disabled.value,
      ...(ctx.variant === 'combobox' ? { selected: selected.value } : {}),
      highlighted: highlighted.value,
    }) as ComboboxItemState,
)

function onPointermove(event: PointerEvent) {
  if (!ctx.highlightItemOnHover.value || disabled.value || highlighted.value) return
  ctx.setHighlighted(itemIndex.value, 'pointer', event)
}

function onClick(event: MouseEvent) {
  if (disabled.value) return
  ctx.selectItem(props.value, event)
}

const rootProps = computed(() =>
  mergeProps(
    {
      id: id.value,
      role: ctx.grid.value ? 'gridcell' : 'option',
      'aria-selected':
        ctx.variant === 'combobox' ? String(selected.value) : String(highlighted.value),
      'aria-disabled': disabled.value ? 'true' : undefined,
      type: props.nativeButton ? 'button' : undefined,
      onMousedown: (event: MouseEvent) => event.preventDefault(),
      onPointermove,
      onClick,
    },
    dataAttrs({
      selected: selected.value,
      highlighted: highlighted.value,
      disabled: disabled.value,
    }),
    attrs,
  ),
)
</script>

<template>
  <Primitive v-if="visible" :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
