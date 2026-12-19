import type { ComponentDocs } from '../shared'

export default {
  parts: {
    RadioGroup:
      'Groups radios, owns the checked value and moves focus between them with the arrow keys. Its template ref exposes the hidden input and the root element.',
  },
  props: {
    RadioGroup: {
      modelValue: 'The value of the checked radio. Use with `v-model`.',
      defaultValue: 'The value of the radio checked at first, when the group is uncontrolled.',
      readOnly: 'Whether the radios can be focused but not checked.',
    },
  },
  events: {
    RadioGroup: {
      valueChange:
        'Emitted when a radio is checked, with the new value and the change details. Call `details.cancel()` to keep the current value.',
    },
  },
} satisfies ComponentDocs
