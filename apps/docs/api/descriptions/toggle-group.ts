import type { ComponentDocs } from '../shared'

export default {
  parts: {
    ToggleGroup:
      'Provides a shared state to a series of toggle buttons and moves focus between them with the arrow keys. Renders a div with the group role.',
  },
  props: {
    ToggleGroup: {
      modelValue:
        'The values of the pressed toggles, bound with `v-model`. This is the controlled counterpart of `defaultValue`.',
      defaultValue:
        'The values of the toggles pressed when the group is first rendered, when not controlled.',
      multiple:
        'When `false`, pressing one toggle releases the others. When `true`, several toggles can be pressed at once.',
      disabled: 'Whether the group and every toggle in it ignore user interaction.',
      orientation: {
        description: 'The layout of the group, which decides the arrow keys that move focus.',
        type: "'horizontal' | 'vertical'",
        default: "'horizontal'",
      },
      loopFocus: {
        description: 'Whether arrow-key focus wraps from the last toggle back to the first.',
        default: 'true',
      },
    },
  },
  events: {
    ToggleGroup: {
      valueChange:
        'Emitted when the pressed toggles change, with the next value and the change details. Call `details.cancel()` to keep the current value.',
    },
  },
} satisfies ComponentDocs
