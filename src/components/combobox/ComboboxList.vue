<script setup lang="ts">
import { computed, onScopeDispose, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { useComboboxRootContext, type ComboboxItemValue } from './context'

export type ComboboxListProps = PrimitiveProps

export interface ComboboxListState {
  empty: boolean
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<ComboboxListProps>(), { as: 'div' })

/**
 * With `items` on the Root, the default slot renders once per filtered item or group. A
 * `virtualized` Root renders it once: the virtualizer reads `useFilteredItems()` itself.
 */
defineSlots<{
  default?: (props: { item: ComboboxItemValue; index: number; empty: boolean }) => unknown
}>()

const attrs = useAttrs()
const ctx = useComboboxRootContext('List')
const { forwardRef, element } = useForwardElement(ctx.listEl)
onScopeDispose(() => {
  if (ctx.listEl.value === element.value) ctx.listEl.value = null
})

function onPointerleave(event: PointerEvent) {
  if (!ctx.highlightItemOnHover.value || ctx.keepHighlight.value) return
  ctx.setHighlighted(-1, 'pointer', event)
}

const rootProps = computed(() =>
  mergeProps(
    {
      id: ctx.listId.value,
      role: ctx.grid.value ? 'grid' : 'listbox',
      'aria-multiselectable': ctx.multiple.value ? 'true' : undefined,
      'aria-readonly': ctx.readOnly.value ? 'true' : undefined,
      tabindex: -1,
      onMousedown: (event: MouseEvent) => event.preventDefault(),
      onPointerleave,
    },
    dataAttrs({ empty: ctx.listEmpty.value }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <template v-if="ctx.hasItems.value && !ctx.virtualized.value">
      <template v-for="(item, index) in ctx.filteredItems.value" :key="index">
        <slot :item="item" :index="index" :empty="ctx.listEmpty.value" />
      </template>
    </template>
    <slot v-else :item="undefined" :index="-1" :empty="ctx.listEmpty.value" />
  </Primitive>
</template>
