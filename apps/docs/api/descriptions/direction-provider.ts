import type { ComponentDocs } from '../shared'

export default {
  parts: {
    DirectionProvider:
      'Enables RTL behavior for the components inside it. Renders no element of its own and does not set the dir attribute.',
  },
  props: {
    DirectionProvider: {
      direction: 'The reading direction of the text. Reactive, so it can follow a locale switch.',
    },
  },
} satisfies ComponentDocs
