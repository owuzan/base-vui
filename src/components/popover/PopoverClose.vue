<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useButton } from '../../internal/button'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { usePopoverClosePart, usePopoverRootContext } from './context'

export interface PopoverCloseProps extends PrimitiveProps {
  disabled?: boolean
  /** Set to `false` when rendering something other than a native `<button>`. */
  nativeButton?: boolean
}

export type PopoverCloseState = Record<string, never>

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<PopoverCloseProps>(), { as: 'button', nativeButton: true })

const attrs = useAttrs()
const ctx = usePopoverRootContext('Close')
usePopoverClosePart()
const buttonProps = useButton({
  disabled: () => props.disabled,
  native: () => props.nativeButton,
})

const rootProps = computed(() =>
  mergeProps(
    buttonProps.value,
    { onClick: (event: MouseEvent) => ctx.setOpen(false, 'close-press', event) },
    dataAttrs({ disabled: props.disabled }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps"><slot /></Primitive>
</template>
