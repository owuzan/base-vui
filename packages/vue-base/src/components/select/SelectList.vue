<script setup lang="ts">
import { computed, onScopeDispose, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { DISABLE_SCROLLBAR_CLASS } from '../csp-provider/disableScrollbar'
import { useSelectRootContext } from './context'

export type SelectListProps = PrimitiveProps

/** Base UI exposes no state for this part. */
export type SelectListState = Record<string, never>

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<SelectListProps>(), { as: 'div' })
defineSlots<{ default?: () => unknown }>()

const attrs = useAttrs()
const ctx = useSelectRootContext('List')
const { forwardRef, element } = useForwardElement(ctx.listEl)
onScopeDispose(() => {
  if (ctx.listEl.value === element.value) ctx.listEl.value = null
})

const rootProps = computed(() =>
  mergeProps(
    {
      id: ctx.listId.value,
      role: 'listbox',
      'aria-labelledby': ctx.labelId.value,
      'aria-multiselectable': ctx.multiple.value ? 'true' : undefined,
      style: ctx.alignedMode.value
        ? { maxHeight: ctx.alignedScrollerHeight.value, overflowY: 'auto' }
        : undefined,
      class: ctx.alignedMode.value ? DISABLE_SCROLLBAR_CLASS : undefined,
    },
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot />
  </Primitive>
</template>
