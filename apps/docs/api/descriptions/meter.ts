import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'Groups all parts of the meter and provides its value. Renders a <div> with role="meter".',
    Track: 'Contains the indicator and represents the full range.',
    Indicator: 'Fills the track up to the current value.',
    Value: 'Displays the current value as formatted text. Hidden from assistive technology.',
    Label: 'An accessible label for the meter.',
  },
  props: {
    Root: {
      min: { description: 'The lowest value of the range.', default: '0' },
      max: { description: 'The highest value of the range.', default: '100' },
      ariaValuetext: 'A readable text alternative for the value. Wins over getAriaValueText.',
    },
  },
} satisfies ComponentDocs
