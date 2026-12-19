import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'Groups all parts of the password field and owns whether the password is revealed. Renders no element.',
    Group: 'A container for the input and the toggle.',
    Input:
      'The native input. Switches between a password and a text input as the password is revealed.',
    Toggle: 'A button that reveals or hides the password.',
    ToggleIndicator:
      'An icon inside the toggle. With `match`, it renders only while the password is revealed or hidden.',
  },
  props: {
    Input: {
      name: 'Identifies the field when a form is submitted.',
    },
  },
  events: {
    Root: {
      revealedChange:
        'Emitted when the password is revealed or hidden, with the reason and the event. Call `details.cancel()` to keep the current state.',
    },
    Input: {
      valueChange: 'Emitted when the value changes, with the reason and the event.',
    },
  },
} satisfies ComponentDocs
