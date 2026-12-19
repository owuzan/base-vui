import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'Groups all parts of the scroll area and tracks its overflow.',
    Viewport: 'The actual scrollable container. Focusable while its content overflows.',
    Content:
      'A container for the content. Lets the scroll area react to size changes of the content.',
    Scrollbar: 'A vertical or horizontal scrollbar. Unmounted while its axis does not overflow.',
    Thumb: 'The draggable part of the scrollbar that shows the scroll position.',
    Corner: 'The area where the vertical and horizontal scrollbars meet.',
  },
} satisfies ComponentDocs
