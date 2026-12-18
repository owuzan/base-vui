<script setup lang="ts">
import { Portal, usePopupPortal, type PopupPortalProps } from '../../internal/portal'
import { useNavigationMenuRootContext } from './context'

export type NavigationMenuPortalProps = PopupPortalProps

export type NavigationMenuPortalState = Record<string, never>

const props = defineProps<NavigationMenuPortalProps>()
const ctx = useNavigationMenuRootContext('Portal')
const rendered = usePopupPortal(props, () => ctx.mounted.value)
</script>

<template>
  <Portal v-if="rendered" :container="container"><slot /></Portal>
</template>
