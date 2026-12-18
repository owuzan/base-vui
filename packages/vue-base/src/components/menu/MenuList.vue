<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { useMenuRootContext } from './context'

export type MenuListProps = PrimitiveProps
export type MenuListState = Record<string, never>

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<MenuListProps>(), { as: 'div' })

const attrs = useAttrs()
const ctx = useMenuRootContext('List')

// With a filter input the popup is a dialog and the list carries the menu semantics.
const rootProps = computed(() =>
  mergeProps(
    ctx.filter
      ? {
          id: ctx.listId.value,
          role: 'menu',
          'aria-labelledby': ctx.kind === 'context-menu' ? undefined : ctx.triggerId.value,
          'aria-orientation': ctx.orientation.value === 'horizontal' ? 'horizontal' : undefined,
        }
      : { role: 'presentation' },
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps"><slot /></Primitive>
</template>
