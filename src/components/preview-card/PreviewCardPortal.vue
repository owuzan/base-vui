<script setup lang="ts">
import { useAttrs } from 'vue'
import { Portal, usePopupPortal, type PopupPortalProps } from '../../internal/portal'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { usePreviewCardRootContext } from './context'

export interface PreviewCardPortalProps extends PopupPortalProps, PrimitiveProps {}

export type PreviewCardPortalState = Record<string, never>

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<PreviewCardPortalProps>(), { as: 'div' })
const ctx = usePreviewCardRootContext('Portal')
const rendered = usePopupPortal(props, () => ctx.mounted.value)
const attrs = useAttrs()
</script>

<template>
  <Portal v-if="rendered" :container="container">
    <Primitive :as="as" :as-child="asChild" v-bind="attrs"><slot /></Primitive>
  </Portal>
</template>
