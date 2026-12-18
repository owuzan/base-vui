<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { provideComboboxGroupContext, useComboboxRootContext } from './context'

export interface ComboboxGroupProps extends PrimitiveProps {
  /** Items of this group, rendered by a child `Combobox.Collection`. */
  items?: readonly unknown[]
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ComboboxGroupProps>(), { as: 'div' })

const attrs = useAttrs()
const ctx = useComboboxRootContext('Group')
const labelId = ref<string>()
provideComboboxGroupContext({
  labelId,
  items: computed(() => (props.items ? [...props.items] : undefined)),
})

const rootProps = computed(() =>
  mergeProps(
    { role: ctx.grid.value ? 'rowgroup' : 'group', 'aria-labelledby': labelId.value },
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps"><slot /></Primitive>
</template>
