import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Separator:
      'A separator element accessible to screen readers. Renders a `<div>` element with `role="separator"`.',
  },
  props: {
    Separator: {
      orientation: {
        description:
          'The orientation of the separator. Sets `aria-orientation` and `data-orientation`.',
        default: "'horizontal'",
      },
    },
  },
} satisfies ComponentDocs
