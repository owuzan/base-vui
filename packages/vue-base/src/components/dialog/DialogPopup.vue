<script setup lang="ts">
import { computed, useAttrs, watch } from 'vue'
import type { FocusTarget } from '../../internal/focus'
import type { TransitionStatus } from '../../internal/transition'
import { usePortalKeepMounted } from '../../internal/portal'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { useDialogRootContext } from './context'

export interface DialogPopupProps extends PrimitiveProps {
  id?: string
  /** Element to focus when the dialog opens. Defaults to the first tabbable element. */
  initialFocus?: FocusTarget
  /** Element to focus when the dialog closes. Defaults to the element focused before opening. */
  finalFocus?: FocusTarget
}

export interface DialogPopupState {
  open: boolean
  transitionStatus: TransitionStatus
  nested: boolean
  nestedDialogOpen: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<DialogPopupProps>(), {
  as: 'div',
  id: undefined,
  initialFocus: undefined,
  finalFocus: undefined,
})
defineSlots<{ default?: (state: DialogPopupState) => unknown }>()
const attrs = useAttrs()
const context = useDialogRootContext('Popup')
const keepMounted = usePortalKeepMounted()
const { forwardRef, element } = useForwardElement()

watch(element, (el) => (context.popupElement.value = el), { flush: 'sync' })
watch(
  () => props.id,
  (id) => (context.popupIdProp.value = id),
  { immediate: true },
)
context.initialFocus.value = () => props.initialFocus
context.finalFocus.value = () => props.finalFocus

const rendered = computed(() => context.mounted.value || keepMounted.value)
const state = computed<DialogPopupState>(() => ({
  open: context.open.value,
  transitionStatus: context.transitionStatus.value,
  nested: context.nested.value,
  nestedDialogOpen: context.nestedOpenDialogCount.value > 0,
}))
const rootProps = computed(() =>
  mergeProps(
    {
      id: context.popupId.value,
      role: context.role,
      tabindex: -1,
      'aria-modal': context.modal.value === true ? 'true' : undefined,
      'aria-labelledby': context.titleId.value,
      'aria-describedby': context.descriptionId.value,
      hidden: !context.mounted.value || undefined,
      style: { '--nested-dialogs': context.nestedOpenDialogCount.value },
    },
    dataAttrs({
      open: state.value.open,
      closed: !state.value.open,
      nested: state.value.nested,
      nestedDialogOpen: state.value.nestedDialogOpen,
    }),
    context.transitionAttrs.value,
    attrs,
  ),
)
</script>

<template>
  <Primitive v-if="rendered" :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
