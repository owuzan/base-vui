import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'Groups all parts of the preview card and owns its open state. Renders no element.',
    Trigger:
      'A link that opens the preview card on hover or keyboard focus. Renders an `<a>` element and can live outside the root when connected with a `handle`.',
    Portal: 'Moves the popup to the end of the body while the preview card is open.',
    Backdrop: 'An overlay below the popup.',
    Positioner: 'Positions the popup against the trigger.',
    Popup: 'The container for the preview card contents.',
    Arrow: 'Points at the trigger.',
    Viewport:
      'Animates the contents of the popup when another trigger opens it. Only needed for content transitions between triggers.',
  },
  props: {
    Root: {
      open: 'Whether the preview card is open. Use with `v-model:open`.',
      defaultOpen: { description: 'Whether the preview card is open initially.', default: 'false' },
      handle: 'A handle from `PreviewCard.createHandle()` that connects detached triggers.',
      triggerId:
        'Id of the trigger the preview card is anchored to. Use with `v-model:trigger-id`.',
      defaultTriggerId: 'Id of the trigger an initially open preview card is anchored to.',
      actionsRef:
        'Receives the imperative `close` and `unmount` actions: a ref object, or a callback in templates.',
    },
    Trigger: {
      handle:
        'A handle from `PreviewCard.createHandle()` that links this trigger to a root elsewhere.',
      payload:
        'Data passed to the root slot as `payload` when this trigger opens the preview card.',
      delay: {
        description: 'How long to wait before opening on hover or keyboard focus, in milliseconds.',
        default: '600',
      },
      closeDelay: {
        description: 'How long to wait before closing after the pointer leaves, in milliseconds.',
        default: '300',
      },
    },
    Portal: {
      container: 'Element, selector or shadow root to render into.',
      keepMounted: {
        description: 'Whether to keep the popup in the DOM while the preview card is closed.',
        default: 'false',
      },
    },
  },
} satisfies ComponentDocs
