import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Button:
      'A button that can render another element and stay focusable while disabled. Renders a `<button type="button">` by default.',
  },
  props: {
    Button: {
      disabled: 'Whether the button ignores clicks and key presses.',
      focusableWhenDisabled: {
        description:
          'Whether the button stays in the tab order while disabled. It gets `aria-disabled` in place of the `disabled` attribute, so focus is not lost when it becomes disabled.',
        default: 'false',
      },
      nativeButton: {
        description:
          'Whether the rendered element is a native `<button>`. Set to `false` when `as` or `asChild` renders something else, so the button gets `role="button"`, a tab stop and Enter and Space handling.',
        default: 'true',
      },
    },
  },
} satisfies ComponentDocs
