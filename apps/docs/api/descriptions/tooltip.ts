import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Provider:
      'Shares delays between the tooltips it wraps, so moving from one trigger to the next opens instantly. Renders no element.',
    Root: 'Groups all parts of the tooltip and owns its open state. Renders no element.',
    Trigger:
      'The element the tooltip describes. Renders a `<button>`; can be rendered outside the root when connected with a `handle`.',
    Portal: 'Moves the popup to the end of the body while it is open.',
    Positioner: 'Positions the popup against the trigger.',
    Popup: 'The container for the tooltip content, with `role="tooltip"`.',
    Arrow: 'Points at the trigger.',
    Viewport:
      'Animates the content of the popup when it changes, such as when another detached trigger opens it.',
  },
  props: {
    Root: {
      disabled: 'Prevents the tooltip from opening and closes it if it is open.',
    },
    Trigger: {
      disabled: 'Prevents this trigger from opening the tooltip. The element itself stays enabled.',
    },
  },
} satisfies ComponentDocs
