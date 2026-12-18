<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import {
  Portal,
  useFocusScope,
  useHideOthers,
  useLayer,
  useScrollLock,
  useTransitionStatus,
  type FocusTarget,
  type LayerDismissReason,
} from '../../src/internal'
import { dataAttrs, useControllableState } from '../../src/utils'

// Minimal popup built only from the shared internals, used to test them together.
const props = withDefaults(
  defineProps<{
    name: string
    open?: boolean
    defaultOpen?: boolean
    modal?: boolean
    portal?: boolean
    dismissOnOutsidePress?: boolean
    dismissOnEscape?: boolean
    initialFocus?: FocusTarget
    finalFocus?: FocusTarget
    kind?: string
  }>(),
  {
    open: undefined,
    portal: true,
    dismissOnOutsidePress: true,
    dismissOnEscape: true,
    initialFocus: undefined,
    finalFocus: undefined,
  },
)

const emit = defineEmits<{
  'update:open': [open: boolean]
  openChange: [open: boolean, reason: LayerDismissReason | 'trigger-press']
  openChangeComplete: [open: boolean]
}>()

const open = useControllableState({
  prop: () => props.open,
  defaultProp: props.defaultOpen,
  onChange: (value) => emit('update:open', value),
})

function setOpen(value: boolean, reason: LayerDismissReason | 'trigger-press') {
  emit('openChange', value, reason)
  open.value = value
}

const trigger = shallowRef<HTMLElement | null>(null)
const popup = shallowRef<HTMLElement | null>(null)

const layer = useLayer({
  open,
  elements: () => [popup],
  triggers: () => [trigger],
  modal: () => props.modal,
  kind: props.kind,
  dismissOnOutsidePress: () => props.dismissOnOutsidePress,
  dismissOnEscape: () => props.dismissOnEscape,
  onDismiss: (reason) => setOpen(false, reason),
})

const { mounted, transitionAttrs } = useTransitionStatus(open, popup, {
  onComplete: (value) => emit('openChangeComplete', value),
})

useFocusScope({
  active: open,
  container: popup,
  trapped: () => props.modal,
  layer,
  initialFocus: () => props.initialFocus,
  finalFocus: () => props.finalFocus,
})
useScrollLock(() => open.value && props.modal)
useHideOthers(
  () => open.value && props.modal,
  () => layer.subtreeElements.value,
)

const popupAttrs = computed(() => ({
  ...transitionAttrs.value,
  ...dataAttrs({
    open: open.value,
    topmost: layer.isTopmost.value,
    nestedOpen: layer.hasOpenChildLayers.value,
  }),
}))
</script>

<template>
  <button
    ref="trigger"
    type="button"
    :data-testid="`${name}-trigger`"
    @click="setOpen(!open, 'trigger-press')"
  >
    {{ name }} trigger
  </button>
  <Portal :disabled="!portal">
    <div
      v-if="mounted"
      ref="popup"
      role="dialog"
      tabindex="-1"
      :aria-label="name"
      :data-testid="`${name}-popup`"
      v-bind="popupAttrs"
    >
      <slot />
    </div>
  </Portal>
</template>
