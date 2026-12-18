<script setup lang="ts">
import { computed, ref, shallowReactive, useAttrs, type ComputedRef } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { provideMenuGroupContext } from './context'
import { useMenuGroupHidden } from './useMenuItem'

export type MenuGroupProps = PrimitiveProps
export type MenuGroupState = Record<string, never>

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<MenuGroupProps>(), { as: 'div' })

const attrs = useAttrs()
const labelId = ref<string | undefined>()
const group = provideMenuGroupContext({
  labelId,
  items: shallowReactive(new Set<ComputedRef<boolean>>()),
})
const hidden = useMenuGroupHidden(group)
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
