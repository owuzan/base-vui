<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { useDrawerRootContext } from './context'

export type DrawerContentProps = PrimitiveProps

/** Base UI exposes no state for this part. */
export type DrawerContentState = Record<string, never>

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<DrawerContentProps>(), { as: 'div' })

const attrs = useAttrs()
useDrawerRootContext('Content')
const rootProps = computed(() => mergeProps({ 'data-drawer-content': '' }, attrs))
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps"><slot /></Primitive>
</template>
