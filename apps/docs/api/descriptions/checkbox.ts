import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'The checkbox itself. Renders a `<span>` and a hidden `<input>` next to it for forms and labels.',
    Indicator: 'Shows whether the checkbox is checked or indeterminate, such as a check mark.',
  },
  props: {
    Root: {
      readOnly: 'Whether the user can focus the checkbox but not change its state.',
    },
  },
  events: {
    Root: {
      checkedChange:
        'Emitted when the checkbox is toggled, with the reason and the event. Call `details.cancel()` to keep the current state.',
    },
  },
} satisfies ComponentDocs
