<script setup lang="ts" generic="Values extends FormValues = FormValues">
import { computed, nextTick, ref, shallowRef, useAttrs, watch } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils/mergeProps'
import {
  provideFormContext,
  type FormActions,
  type FormErrors,
  type FormFieldRegistration,
  type FormSubmitEventDetails,
  type FormValidationMode,
  type FormValues,
} from './context'

export interface FormProps<Values extends FormValues = FormValues> extends PrimitiveProps {
  /** External errors (e.g. from a server), keyed by `Field.Root` `name`. Cleared per field on change. */
  errors?: FormErrors
  /** When fields validate. `validationMode` on `Field.Root` takes precedence. */
  validationMode?: FormValidationMode
  /** Called with the field values on a valid submit; the native submit is then prevented. */
  onFormSubmit?: (values: Values, details: FormSubmitEventDetails) => void
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<FormProps<Values>>(), {
  as: 'form',
  validationMode: 'onSubmit',
})

defineSlots<{ default?: () => unknown }>()

const attrs = useAttrs()
const fields = shallowRef(new Set<FormFieldRegistration>())
const errors = ref<FormErrors>({ ...props.errors })
const submitAttempted = ref(false)
let focusOnErrors = false

function orderedFields() {
  return Array.from(fields.value).sort((a, b) => {
    const elA = a.element()
    const elB = b.element()
    if (!elA || !elB) return 0
    return elA.compareDocumentPosition(elB) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
  })
}

function getValues(): FormValues {
  const values: FormValues = {}
  for (const field of fields.value) {
    const name = field.name()
    if (name) values[name] = field.getValue()
  }
  return values
}

function focusFirstInvalid() {
  const invalid = orderedFields().find((field) => field.invalid())
  invalid?.focus()
  return !!invalid
}

watch(
  () => props.errors,
  async (next) => {
    errors.value = { ...next }
    if (!focusOnErrors) return
    focusOnErrors = false
    await nextTick()
    focusFirstInvalid()
  },
)

function callUserSubmit(event: Event) {
  for (const handler of [attrs.onSubmit].flat()) {
    if (typeof handler === 'function') handler(event)
  }
}

// Like Base UI, async validators run but do not hold the submit: only results known now count.
function onSubmit(event: Event) {
  submitAttempted.value = true
  for (const field of orderedFields()) field.validate()
  if (focusFirstInvalid()) {
    event.preventDefault()
    return
  }
  focusOnErrors = true
  callUserSubmit(event)
  if (props.onFormSubmit) {
    event.preventDefault()
    props.onFormSubmit(getValues() as Values, { reason: 'none', event })
  }
}

function validate(fieldName?: string) {
  for (const field of orderedFields()) {
    if (fieldName === undefined || field.name() === fieldName) field.validate()
  }
}

provideFormContext({
  errors,
  clearErrors: (name) => {
    if (!name || !(name in errors.value)) return
    const next = { ...errors.value }
    delete next[name]
    errors.value = next
  },
  validationMode: computed(() => props.validationMode),
  submitAttempted,
  register: (field) => {
    fields.value = new Set(fields.value).add(field)
    return () => {
      const next = new Set(fields.value)
      next.delete(field)
      fields.value = next
    }
  },
  getValues,
})

defineExpose<FormActions>({ validate })

const rootProps = computed(() => {
  const { onSubmit: _userSubmit, ...rest } = attrs
  return mergeProps({ novalidate: true, onSubmit }, rest)
})
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot />
  </Primitive>
</template>
