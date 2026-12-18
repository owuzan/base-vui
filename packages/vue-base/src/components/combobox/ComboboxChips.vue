<script setup lang="ts">
import { computed, onScopeDispose, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { useComboboxRootContext } from './context'

export type ComboboxChipsProps = PrimitiveProps

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<ComboboxChipsProps>(), { as: 'div' })

const attrs = useAttrs()
const ctx = useComboboxRootContext('Chips')
const { forwardRef, element } = useForwardElement(ctx.chipsEl)
onScopeDispose(() => {
  if (ctx.chipsEl.value === element.value) ctx.chipsEl.value = null
})

function onMousedown(event: MouseEvent) {
  if (event.target !== event.currentTarget || ctx.disabled.value) return
  event.preventDefault()
  ctx.focusInput()
}

const rootProps = computed(() => mergeProps({ onMousedown }, attrs))
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps"><slot /></Primitive>
</template>
