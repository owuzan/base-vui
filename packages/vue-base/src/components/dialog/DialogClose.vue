<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useButton } from '../../internal/button'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { useDialogRootContext } from './context'

export interface DialogCloseProps extends PrimitiveProps {
  disabled?: boolean
  /** Set to `false` when rendering something other than a native `<button>`. */
  nativeButton?: boolean
}

export interface DialogCloseState {
  disabled: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<DialogCloseProps>(), { as: 'button', nativeButton: true })
defineSlots<{ default?: (state: DialogCloseState) => unknown }>()
const attrs = useAttrs()
const context = useDialogRootContext('Close')
const buttonProps = useButton({ disabled: () => props.disabled, native: () => props.nativeButton })

function onClick(event: MouseEvent) {
  if (props.disabled || !context.open.value) return
  context.setOpen(false, { reason: 'close-press', event })
}

const state = computed<DialogCloseState>(() => ({ disabled: props.disabled }))
const rootProps = computed(() =>
  mergeProps(buttonProps.value, { onClick }, dataAttrs({ disabled: props.disabled }), attrs),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
