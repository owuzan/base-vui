<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps, useLabelId } from '../../utils'
import { useListboxRootContext } from './context'

export type ListboxLabelProps = PrimitiveProps

/** Base UI exposes no state for this part. */
export type ListboxLabelState = Record<string, never>

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<ListboxLabelProps>(), { as: 'div' })
defineSlots<{ default?: () => unknown }>()

const attrs = useAttrs()
const ctx = useListboxRootContext('Label')
const id = computed(() => `${ctx.id.value}-label`)
useLabelId(ctx.labelId, id)

function onMousedown(event: MouseEvent) {
  // A double click on the label must not select its text.
  if (event.detail > 1) event.preventDefault()
}

function onClick() {
  const list = ctx.listEl.value
  if (list && !ctx.disabled.value)
    list.focus({ focusVisible: true } as Parameters<HTMLElement['focus']>[0])
}

const rootProps = computed(() => mergeProps({ onMousedown, onClick }, attrs, { id: id.value }))
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps"><slot /></Primitive>
</template>
