<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { useDrawerProviderContext } from './context'

export type DrawerIndentProps = PrimitiveProps

export interface DrawerIndentState {
  /** Whether any drawer inside the nearest `Drawer.Provider` is open. */
  active: boolean
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<DrawerIndentProps>(), { as: 'div' })
defineSlots<{ default?: (state: DrawerIndentState) => unknown }>()

const attrs = useAttrs()
const provider = useDrawerProviderContext('Indent')
const rootProps = computed(() => {
  const { swipeProgress, frontmostHeight } = provider.visualState.value
  return mergeProps(
    dataAttrs({ active: provider.active.value, inactive: !provider.active.value }),
    attrs,
    {
      style: {
        '--drawer-swipe-progress': swipeProgress <= 0 ? '0' : `${swipeProgress}`,
        '--drawer-height': frontmostHeight <= 0 ? undefined : `${frontmostHeight}px`,
      },
    },
  )
})
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot :active="provider.active.value" />
  </Primitive>
</template>
