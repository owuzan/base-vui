<script setup lang="ts">
import { Portal, usePopupPortal, type PopupPortalProps } from '../../internal/portal'
import { useMenuRootContext } from './context'

export type MenuPortalProps = PopupPortalProps
export type MenuPortalState = Record<string, never>

const props = defineProps<MenuPortalProps>()
const ctx = useMenuRootContext('Portal')
const rendered = usePopupPortal(props, () => ctx.mounted.value)
</script>

<template>
  <Portal v-if="rendered" :container="container"><slot /></Portal>
</template>
