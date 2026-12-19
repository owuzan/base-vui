import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'Groups all parts of the alert dialog and owns its open state. Always modal. Renders no element.',
    Trigger: 'A button that opens the alert dialog. Can live outside the root when given a handle.',
    Portal: 'Moves the backdrop and popup to the end of the body while the alert dialog is open.',
    Backdrop: 'An overlay below the popup. Not rendered for nested dialogs unless forced.',
    Viewport: 'A positioning container for the popup that can be made scrollable.',
    Popup:
      'The container for the alert dialog contents. Renders an element with the `alertdialog` role.',
    Title: 'A heading that labels the alert dialog. Renders an h2 element.',
    Description: 'A paragraph that explains the consequences of the action. Renders a paragraph.',
    Close: 'A button that closes the alert dialog.',
  },
  props: {
    Root: {
      open: 'Whether the alert dialog is open. Use with `v-model:open`.',
      defaultOpen: { description: 'Whether the alert dialog is open initially.', default: 'false' },
      handle: 'A handle from `AlertDialog.createHandle()` that connects detached triggers.',
      triggerId: 'Id of the trigger the alert dialog is open from. Use with `v-model:trigger-id`.',
      defaultTriggerId: 'Id of the trigger the alert dialog is open from initially.',
    },
    Trigger: {
      handle:
        'A handle from `AlertDialog.createHandle()` that links this trigger to a root elsewhere.',
      payload:
        'Data passed to the root slot as `payload` when this trigger opens the alert dialog.',
      nativeButton: {
        description:
          'Whether the rendered element is a native `<button>`. Set to `false` with `as`.',
        default: 'true',
      },
    },
    Portal: {
      container: 'Element, selector or shadow root to render into.',
      keepMounted: {
        description: 'Whether to keep the popup in the DOM while the alert dialog is closed.',
        default: 'false',
      },
    },
    Backdrop: {
      forceRender: {
        description: 'Whether to render the backdrop even when the alert dialog is nested.',
        default: 'false',
      },
    },
    Popup: {
      initialFocus:
        'Element to focus when the alert dialog opens: a ref, an element, `false` to leave focus alone, or a function receiving the interaction type. Defaults to the first tabbable element, or the popup on touch.',
      finalFocus:
        'Element to focus when the alert dialog closes, in the same forms as `initialFocus`. Defaults to the trigger or the element focused before opening.',
    },
    Close: {
      nativeButton: {
        description:
          'Whether the rendered element is a native `<button>`. Set to `false` with `as`.',
        default: 'true',
      },
    },
  },
} satisfies ComponentDocs
