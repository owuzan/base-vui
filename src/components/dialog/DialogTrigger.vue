<script setup lang="ts" generic="Payload = unknown">
import { computed, useAttrs, watch } from 'vue'
import { useButton } from '../../internal/button'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps, useId } from '../../utils'
import { useOptionalDialogRootContext } from './context'
import type { DialogHandle } from './handle'
import { missingContextError } from '../../internal/context'

export interface DialogTriggerProps<Payload = unknown> extends PrimitiveProps {
  id?: string
  disabled?: boolean
  /** Set to `false` when rendering something other than a native `<button>`. */
  nativeButton?: boolean
  /** Handle of the dialog to open, for triggers rendered outside their `Root`. */
  handle?: DialogHandle<Payload>
  /** Data passed to the `Root` default slot while this trigger is the active one. */
  payload?: Payload
}

export interface DialogTriggerState {
  disabled: boolean
  open: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<DialogTriggerProps<Payload>>(), {
  as: 'button',
  nativeButton: true,
})
defineSlots<{ default?: (state: DialogTriggerState) => unknown }>()
const attrs = useAttrs()

const injected = useOptionalDialogRootContext()
const store = props.handle?.store ?? injected?.store
if (!store) throw missingContextError('Dialog', 'Trigger', 'Root', 'get a `handle`')

const id = useId(() => props.id, 'dialog-trigger')
const { forwardRef, element } = useForwardElement()

watch(
  id,
  (value, _, onCleanup) => {
    const entry = { element: () => element.value, payload: () => props.payload }
    store.triggers.set(value, entry)
    onCleanup(() => {
      if (store.triggers.get(value) === entry) store.triggers.delete(value)
    })
  },
  { immediate: true },
)

const root = computed(() => store.root.value)
const open = computed(
  () => !!root.value?.open.value && root.value.resolvedTriggerId.value === id.value,
)

const buttonProps = useButton({
  disabled: () => props.disabled,
  native: () => props.nativeButton,
})

function onClick(event: MouseEvent) {
  if (props.disabled || !root.value) return
  root.value.setOpen(!open.value, { reason: 'trigger-press', event, triggerId: id.value })
}

const state = computed<DialogTriggerState>(() => ({ disabled: props.disabled, open: open.value }))
const rootProps = computed(() =>
  mergeProps(
    buttonProps.value,
    {
      id: id.value,
      'aria-haspopup': 'dialog',
      'aria-expanded': open.value ? 'true' : 'false',
      'aria-controls': open.value ? root.value?.popupId.value : undefined,
      onClick,
    },
    dataAttrs({ popupOpen: open.value, disabled: props.disabled }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
