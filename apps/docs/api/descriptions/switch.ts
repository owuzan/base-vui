import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'The switch itself. Renders a `<span role="switch">` and a hidden checkbox `<input>` next to it for forms and labels. Its template ref exposes the input and the root element.',
    Thumb: 'The moving part of the switch that shows whether it is on or off.',
  },
  props: {
    Root: {
      readOnly: 'Whether the user can focus the switch but not change its state.',
      required: 'Whether the switch must be on before the owning form can be submitted.',
    },
  },
  events: {
    Root: {
      checkedChange:
        'Emitted when the switch is toggled, with the reason and the event. Call `details.cancel()` to keep the current state.',
    },
  },
} satisfies ComponentDocs
