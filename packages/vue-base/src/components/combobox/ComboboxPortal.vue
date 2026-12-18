<script setup lang="ts">
import { Portal, usePopupPortal, type PopupPortalProps } from '../../internal/portal'
import { useComboboxRootContext } from './context'

export type ComboboxPortalProps = PopupPortalProps

const props = defineProps<ComboboxPortalProps>()
const ctx = useComboboxRootContext('Portal')
const rendered = usePopupPortal(props, () => ctx.mounted.value)
</script>

<template>
  <Portal v-if="rendered" :container="container"><slot /></Portal>
</template>
