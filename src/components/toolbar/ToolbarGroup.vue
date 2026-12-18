<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import {
  provideToolbarGroupContext,
  useToolbarDisabled,
  useToolbarRootContext,
  type ToolbarOrientation,
} from './context'

export interface ToolbarGroupProps extends PrimitiveProps {
  /** Whether all controls in the group should ignore user interaction. */
  disabled?: boolean
}

export interface ToolbarGroupState {
  disabled: boolean
  orientation: ToolbarOrientation
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<ToolbarGroupProps>(), { as: 'div' })

defineSlots<{ default?: (state: ToolbarGroupState) => unknown }>()

const attrs = useAttrs()
const root = useToolbarRootContext('Group')
const disabled = useToolbarDisabled('Group', () => props.disabled)
provideToolbarGroupContext({ disabled })

const state = computed<ToolbarGroupState>(() => ({
  disabled: disabled.value,
  orientation: root.orientation.value,
}))

const rootProps = computed(() =>
  mergeProps(
    { role: 'group' },
    dataAttrs({ orientation: root.orientation.value, disabled: disabled.value }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
