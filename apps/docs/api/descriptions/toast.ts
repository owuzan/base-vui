import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Provider:
      'Owns the toasts, their timers and the limit, and provides them to `useToastManager()`. Renders no element.',
    Portal: 'Moves the viewport to the end of the body.',
    Viewport:
      'The landmark region that holds the toasts. Press F6 to move focus into it and back out.',
    Root: 'A single toast. Handles swipe to dismiss, Escape and the stacking variables.',
    Content:
      'The container for the contents of a toast. Knows whether it sits behind the front toast.',
    Title: "A heading that labels the toast. Renders the toast's `title` when it has no content.",
    Description:
      "A paragraph that describes the toast. Renders the toast's `description` when it has no content.",
    Action: "A button that runs the toast's action. Renders only with content or `actionProps`.",
    Close: 'A button that closes the toast.',
    Positioner: 'Positions an anchored toast against an element.',
    Arrow: 'Points at the anchor of an anchored toast.',
  },
  props: {
    Provider: {
      limit: { description: 'Maximum number of toasts shown at once.', default: '3' },
      timeout: {
        description: 'Default time in ms before a toast closes on its own. `0` keeps it open.',
        default: '5000',
      },
      toastManager: 'A manager from `createToastManager()` to add toasts from outside components.',
    },
    Portal: {
      container: 'Element, shadow root, selector or ref to portal into. Defaults to the body.',
    },
    Root: {
      toast: 'The toast object to render, from `useToastManager().toasts`.',
      swipeDirection: {
        description: 'Directions the toast can be swiped to dismiss it.',
        default: "['down', 'right']",
      },
    },
    Title: { id: 'Id of the heading. Generated when omitted.' },
    Description: { id: 'Id of the paragraph. Generated when omitted.' },
    Action: {
      nativeButton: {
        description:
          'Whether the part renders a native `<button>`. Set to `false` for other elements.',
        default: 'true',
      },
    },
    Close: {
      nativeButton: {
        description:
          'Whether the part renders a native `<button>`. Set to `false` for other elements.',
        default: 'true',
      },
    },
    Positioner: {
      toast: 'The toast to position. Its `positionerProps` act as defaults for the other props.',
      anchor: 'Element, virtual element or ref the toast is anchored to.',
      side: { description: 'Side of the anchor to place the toast on.', default: "'top'" },
      align: { description: 'Alignment of the toast along the chosen side.', default: "'center'" },
      disableAnchorTracking: {
        description: 'Whether to stop following the anchor when it moves or resizes.',
        default: 'false',
      },
    },
  },
} satisfies ComponentDocs
