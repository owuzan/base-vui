import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'Groups all parts of the listbox and owns its value. Renders no element.',
    Label: 'A visible label for the listbox. Pressing it focuses the list.',
    List: 'The container for the items, with the `listbox` role.',
    Item: 'An option in the list.',
    ItemIndicator: 'Shown while its item is selected, such as a check mark.',
    Group: 'Groups related items with a label.',
    GroupLabel: 'A label for a group of items.',
  },
  props: {
    Root: {
      modelValue: {
        description:
          'The selected value (controlled, `v-model`). An array when `multiple` is set, `null` when nothing is selected.',
      },
      defaultValue: 'The initially selected value when uncontrolled.',
    },
  },
  events: {
    Root: {
      valueChange:
        'Emitted when the selection changes, with the reason and the event. Call `details.cancel()` to keep the current value.',
      itemHighlighted:
        'Emitted when the highlighted item changes, with the reason, the event and the item index.',
    },
  },
} satisfies ComponentDocs
