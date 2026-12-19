import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Toggle:
      'A two-state button that can be on or off. Renders a `<button>` element with `aria-pressed`.',
  },
  props: {
    Toggle: {
      pressed:
        'Whether the toggle is pressed, bound with `v-model:pressed`. This is the controlled counterpart of `defaultPressed`.',
      defaultPressed: {
        description: 'Whether the toggle is pressed when first rendered, when not controlled.',
        default: 'false',
      },
      value:
        'A unique value that identifies the toggle inside a Toggle Group. Generated when omitted.',
      nativeButton: {
        description:
          'Whether the component renders a native `<button>`. Set to `false` when `as` or `asChild` renders another element, so the button semantics and keyboard handling are added.',
        default: 'true',
      },
    },
  },
  events: {
    Toggle: {
      pressedChange:
        'Emitted when the toggle is about to change, with the next pressed state and the change details. Call `details.cancel()` to keep the current state.',
    },
  },
} satisfies ComponentDocs
