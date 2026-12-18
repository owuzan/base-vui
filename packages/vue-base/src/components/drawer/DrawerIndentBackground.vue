<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { useDrawerProviderContext } from './context'

export type DrawerIndentBackgroundProps = PrimitiveProps

export interface DrawerIndentBackgroundState {
  /** Whether any drawer inside the nearest `Drawer.Provider` is open. */
  active: boolean
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<DrawerIndentBackgroundProps>(), { as: 'div' })
defineSlots<{ default?: (state: DrawerIndentBackgroundState) => unknown }>()

const attrs = useAttrs()
const provider = useDrawerProviderContext('IndentBackground')
const rootProps = computed(() =>
  mergeProps(dataAttrs({ active: provider.active.value, inactive: !provider.active.value }), attrs),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot :active="provider.active.value" />
  </Primitive>
</template>
