<script setup lang="ts">
import { computed, onScopeDispose, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { useSelectItemContext } from './context'

export type SelectItemTextProps = PrimitiveProps

/** Base UI exposes no state for this part. */
export type SelectItemTextState = Record<string, never>

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<SelectItemTextProps>(), { as: 'div' })
defineSlots<{ default?: () => unknown }>()

const attrs = useAttrs()
const item = useSelectItemContext('ItemText')
const { forwardRef, element } = useForwardElement(item.textEl)
onScopeDispose(() => {
  if (item.textEl.value === element.value) item.textEl.value = null
})
const rootProps = computed(() => mergeProps(attrs))
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot />
  </Primitive>
</template>
