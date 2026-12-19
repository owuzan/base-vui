import type { ComponentDocs } from '../shared'

export default {
  parts: {
    CheckboxGroup:
      'Provides shared state to a series of checkboxes. Renders a `<div>` with the `group` role.',
  },
  props: {
    CheckboxGroup: {
      modelValue: 'Values of the checkboxes in the group that are ticked. Use with `v-model`.',
      defaultValue: {
        description:
          'Values of the checkboxes in the group that are initially ticked, when uncontrolled.',
        default: '[]',
      },
      allValues: {
        description:
          'Values of all checkboxes in the group. Required when the group has a parent checkbox.',
        default: '[]',
      },
      disabled: 'Whether the group and all its checkboxes should ignore user interaction.',
    },
  },
  events: {
    CheckboxGroup: {
      valueChange:
        'Emitted when a checkbox in the group is ticked or unticked, with the new value and cancelable details.',
    },
  },
} satisfies ComponentDocs
