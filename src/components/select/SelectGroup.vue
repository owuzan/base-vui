<script setup lang="ts">
import { computed, ref, shallowReactive, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { provideSelectGroupContext } from './context'

export type SelectGroupProps = PrimitiveProps
export type SelectGroupState = Record<string, never>

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<SelectGroupProps>(), { as: 'div' })
defineSlots<{ default?: () => unknown }>()

const attrs = useAttrs()
const labelId = ref<string | undefined>()
const items = shallowReactive(new Set<() => boolean>())
provideSelectGroupContext({
  labelId,
  registerItem: (hidden) => {
    items.add(hidden)
    return () => items.delete(hidden)
  },
})
// A filter that hides every item of the group hides the group, label included.
const hidden = computed(() => items.size > 0 && [...items].every((isHidden) => isHidden()))
const rootProps = computed(() =>
  mergeProps(
    { role: 'group', 'aria-labelledby': labelId.value, hidden: hidden.value || undefined },
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps"><slot /></Primitive>
</template>
