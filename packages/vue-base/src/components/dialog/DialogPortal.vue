<script setup lang="ts">
import { useAttrs } from 'vue'
import { Portal, usePopupPortal, type PopupPortalProps } from '../../internal/portal'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { useDialogRootContext } from './context'

export interface DialogPortalProps extends PopupPortalProps, PrimitiveProps {}

/** Base UI exposes no state for this part. */
export type DialogPortalState = Record<string, never>

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<DialogPortalProps>(), { as: 'div' })
const ctx = useDialogRootContext('Portal')
const rendered = usePopupPortal(props, () => ctx.mounted.value)
const attrs = useAttrs()
</script>

<template>
  <Portal v-if="rendered" :container="container">
    <Primitive :as="as" :as-child="asChild" v-bind="attrs"><slot /></Primitive>
  </Portal>
</template>
