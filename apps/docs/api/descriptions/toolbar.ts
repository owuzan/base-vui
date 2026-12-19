import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'A container for a set of buttons and controls. Renders a div with the toolbar role and moves focus between its items with the arrow keys.',
    Button:
      'A button that can be used as-is or wrap a popup trigger or a toggle. Renders a button.',
    Link: 'A link that takes part in the toolbar’s keyboard navigation. Renders an a element.',
    Input: 'A native input that takes part in the toolbar’s keyboard navigation. Renders an input.',
    Group:
      'Groups several toolbar items, such as related toggles. Renders a div with the group role.',
    Separator:
      'Separates groups of toolbar items. Renders a div with the separator role, oriented across the toolbar.',
  },
  props: {
    Root: {
      loopFocus: {
        description:
          'Whether keyboard focus wraps from the last item to the first and the other way round.',
        default: 'true',
      },
      disabled: 'Whether every item in the toolbar ignores user interaction.',
      orientation: {
        description:
          'Orientation of the toolbar, which controls the arrow keys used for navigation.',
        type: "'horizontal' | 'vertical'",
        default: "'horizontal'",
      },
    },
    Button: {
      disabled: 'Whether the button ignores user interaction.',
      focusableWhenDisabled: {
        description:
          'Whether the button stays focusable and reachable with the arrow keys while disabled.',
        default: 'true',
      },
      nativeButton: {
        description:
          'Whether the rendered element is a native button. Set to `false` when `as` or `asChild` renders another element.',
        default: 'true',
      },
    },
    Input: {
      modelValue:
        'The value of the input, bound with `v-model`. Emitted back as the input’s string value.',
      defaultValue: 'The value of the input when it is first rendered, when not controlled.',
      disabled: 'Whether the input ignores user interaction.',
      focusableWhenDisabled: {
        description:
          'Whether the input stays focusable and reachable with the arrow keys while disabled.',
        default: 'true',
      },
    },
    Group: {
      disabled: 'Whether every item in the group ignores user interaction.',
    },
    Separator: {
      orientation: {
        description: 'Orientation of the separator. Defaults to the opposite of the toolbar’s.',
        type: "'horizontal' | 'vertical'",
      },
    },
  },
} satisfies ComponentDocs
