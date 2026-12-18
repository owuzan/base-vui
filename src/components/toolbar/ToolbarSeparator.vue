<script setup lang="ts">
import { computed } from 'vue'
import type { PrimitiveProps } from '../../internal/primitive'
import Separator, { type SeparatorOrientation } from '../separator/Separator.vue'
import { useToolbarRootContext } from './context'

export interface ToolbarSeparatorProps extends PrimitiveProps {
  /** Defaults to the opposite of the toolbar's orientation. */
  orientation?: SeparatorOrientation
}

const props = withDefaults(defineProps<ToolbarSeparatorProps>(), {
  as: 'div',
  orientation: undefined,
})

const root = useToolbarRootContext('Separator')
const orientation = computed<SeparatorOrientation>(
  () => props.orientation ?? (root.orientation.value === 'horizontal' ? 'vertical' : 'horizontal'),
)
</script>

<template>
  <Separator :as="as" :as-child="asChild" :orientation="orientation"><slot /></Separator>
</template>
