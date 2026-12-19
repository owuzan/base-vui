import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Input:
      'A native text input that tracks its own state. Inside `Field.Root` it gets the label, description and validation of the field.',
  },
  props: {
    Input: {
      name: 'Identifies the input when a form is submitted. `name` on `Field.Root` takes precedence.',
      modelValue: 'The value of the input (`v-model`). Leave it unset to keep the value internal.',
      defaultValue: 'The initial value when uncontrolled.',
      as: { default: "'input'" },
    },
  },
  events: {
    Input: {
      valueChange:
        'Emitted when the user changes the value, with the change details. Call `details.cancel()` to reject the change.',
    },
  },
} satisfies ComponentDocs
