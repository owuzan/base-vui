import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'Groups all parts of the progress bar and provides the task completion status to screen readers. Renders a <div> with role="progressbar".',
    Label: 'An accessible label for the progress bar. Renders a <span>.',
    Value:
      'A text label displaying the current value, hidden from screen readers. Renders a <span>.',
    Track: 'Contains the progress bar indicator. Renders a <div>.',
    Indicator:
      'Visualizes the completion status of the task by setting its width. Renders a <div>.',
  },
  props: {
    Root: {
      value: 'The current value. Pass `null` when the progress is indeterminate.',
      min: { description: 'The minimum value.', default: '0' },
      max: { description: 'The maximum value.', default: '100' },
      format:
        'Options to format the value with `Intl.NumberFormat`. Without them the value is shown as a percentage of the range.',
      locale:
        'The locale used by `Intl.NumberFormat` when formatting the value. Defaults to the runtime locale, and to `en-US` while server rendering and hydrating.',
      getAriaValueText:
        'Builds a readable text alternative for the current value. Receives the formatted value (empty when indeterminate) and the raw value.',
      ariaValuetext:
        'A readable text alternative for the current value. Takes precedence over `get-aria-value-text`.',
    },
    Label: {
      id: 'Id of the label, referenced by the root through `aria-labelledby`. Generated when omitted.',
    },
  },
} satisfies ComponentDocs
