<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useAttrs, watch } from 'vue'
import { useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import {
  HIDE_NATIVE_REVEAL_CLASS,
  useHideNativeRevealStyle,
} from '../csp-provider/hideNativeReveal'
import FieldControl, { type FieldControlValue } from '../field/FieldControl.vue'
import type { FieldControlChangeEventDetails } from '../field/changeEventDetails'
import type { FieldState } from '../field/context'
import { usePasswordFieldRootContext, type PasswordFieldInputState } from './context'

export interface PasswordFieldInputProps extends PrimitiveProps {
  /** The id of the input element. Defaults to the Root's `id`. */
  id?: string
  name?: string
  /** Controlled value (`v-model`). */
  modelValue?: FieldControlValue
  /** Initial value when uncontrolled. */
  defaultValue?: FieldControlValue
  /** Autofill hint. While the password is revealed the input renders `autocomplete="off"`. */
  autocomplete?: string
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<PasswordFieldInputProps>(), {
  as: 'input',
  id: undefined,
  name: undefined,
  modelValue: undefined,
  defaultValue: undefined,
  autocomplete: 'current-password',
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  valueChange: [value: string, details: FieldControlChangeEventDetails]
}>()

defineSlots<{ default?: (state: PasswordFieldInputState) => unknown }>()

const attrs = useAttrs()
const root = usePasswordFieldRootContext('Input')
const { forwardRef, element } = useForwardElement<HTMLInputElement>()

useHideNativeRevealStyle(element)

// A field that starts revealed mounts as a password field and switches to text once mounted, so
// browsers keep classifying it as one and still offer to save what is typed while revealed.
const maskedForMount = ref(root.state.value.revealed)
onMounted(() => (maskedForMount.value = false))
const showsText = computed(() => root.state.value.revealed && !maskedForMount.value)

let lastInput: HTMLInputElement | null = null

function onFormEvent(event: Event) {
  const input = root.inputEl.value
  if (input && event.target === input.form) {
    root.requestRevealed(event.type === 'submit' ? 'form-submit' : 'form-reset', event)
  }
}

watch(
  element,
  (input, _, onCleanup) => {
    root.inputEl.value = input
    if (!input) return
    // An input that replaces another one while revealed is created as text.
    if (input !== lastInput && input.type !== 'password') {
      const type = input.type
      input.type = 'password'
      input.type = type
    }
    lastInput = input
    // `submit` and `reset` don't leave a shadow root, so it is listened to as well.
    const rootNode = input.getRootNode()
    const targets: EventTarget[] = [input.ownerDocument]
    if (rootNode instanceof ShadowRoot) targets.push(rootNode)
    for (const target of targets) {
      target.addEventListener('submit', onFormEvent, true)
      target.addEventListener('reset', onFormEvent, true)
    }
    onCleanup(() => {
      for (const target of targets) {
        target.removeEventListener('submit', onFormEvent, true)
        target.removeEventListener('reset', onFormEvent, true)
      }
    })
  },
  { immediate: true },
)

watch(
  () => [element.value, props.id, root.rootId()] as const,
  ([input]) => {
    root.renderedInputId.value = input?.id || undefined
  },
  { immediate: true, flush: 'post' },
)

onBeforeUnmount(() => {
  if (root.inputEl.value === element.value) {
    root.inputEl.value = null
    root.renderedInputId.value = undefined
  }
})

const inputProps = computed(() =>
  mergeProps(
    { autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false' },
    dataAttrs({ revealed: root.state.value.revealed }),
    attrs,
    { class: HIDE_NATIVE_REVEAL_CLASS },
    showsText.value
      ? { type: 'text', autocomplete: 'off' }
      : { type: 'password', autocomplete: props.autocomplete },
  ),
)

const slotState = (state: FieldState): PasswordFieldInputState => ({
  ...state,
  revealed: root.state.value.revealed,
})
</script>

<template>
  <FieldControl
    :id="props.id ?? root.rootId()"
    :ref="forwardRef"
    :as="as"
    :as-child="asChild"
    :name="name"
    :disabled="root.state.value.disabled"
    :model-value="modelValue"
    :default-value="defaultValue"
    v-bind="inputProps"
    @update:model-value="emit('update:modelValue', $event)"
    @value-change="(value, details) => emit('valueChange', value, details)"
  >
    <template v-if="$slots.default" #default="state"><slot v-bind="slotState(state)" /></template>
  </FieldControl>
</template>
