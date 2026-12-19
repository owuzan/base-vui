import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'Groups a set of fields and labels them with the legend. Renders a `<fieldset>` element.',
    Legend:
      'An accessible label for the fieldset, linked with `aria-labelledby`. Renders a `<div>` element.',
  },
  props: {
    Root: {
      disabled: {
        description:
          'Whether every field in the fieldset ignores user interaction. Nested fieldsets inherit it.',
        default: 'false',
      },
    },
  },
} satisfies ComponentDocs
