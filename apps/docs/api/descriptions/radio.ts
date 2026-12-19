import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'A radio button. Renders a span and a hidden radio input next to it. Its template ref exposes the input and the root element.',
    Indicator: 'Shown while the radio is checked, such as a dot.',
  },
  props: {
    Root: {
      value:
        'The value the group takes when this radio is checked. Any value works; it is compared with `Object.is`.',
      disabled:
        'Whether the radio ignores user interaction. Also set by the group and by `Field.Item`.',
      readOnly: 'Whether the radio can be focused but not checked. Also set by the group.',
      required:
        'Whether a radio of the group must be checked before the owning form can be submitted.',
    },
    Indicator: {
      keepMounted: 'Whether to keep the indicator in the DOM while the radio is unchecked.',
    },
  },
} satisfies ComponentDocs
