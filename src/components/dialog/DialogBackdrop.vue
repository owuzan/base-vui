<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useFloatingBackdrop } from '../../internal/floating'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import type { TransitionStatus } from '../../internal/transition'
import { useDialogRootContext } from './context'

export interface DialogBackdropProps extends PrimitiveProps {
  /** Render the backdrop even when the dialog is nested in another dialog. */
  forceRender?: boolean
}

export interface DialogBackdropState {
  open: boolean
  transitionStatus: TransitionStatus
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<DialogBackdropProps>(), { as: 'div' })
defineSlots<{ default?: (state: DialogBackdropState) => unknown }>()

const ctx = useDialogRootContext('Backdrop')
const backdrop = useFloatingBackdrop({
  attrs: useAttrs(),
  open: () => ctx.open.value,
  mounted: () => ctx.mounted.value,
  transitionAttrs: () => ctx.transitionAttrs.value,
})
const rendered = computed(() => (props.forceRender || !ctx.nested.value) && backdrop.rendered.value)
const rootProps = backdrop.rootProps
const state = computed<DialogBackdropState>(() => ({
  open: ctx.open.value,
  transitionStatus: ctx.transitionStatus.value,
}))
</script>

<template>
  <Primitive v-if="rendered" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
