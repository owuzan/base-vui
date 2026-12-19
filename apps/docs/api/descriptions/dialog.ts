import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'Groups all parts of the dialog and owns its open state. Renders no element.',
    Trigger: 'A button that opens the dialog. Can live outside the root when given a handle.',
    Portal: 'Moves the backdrop and popup to the end of the body while the dialog is open.',
    Backdrop: 'An overlay below the popup. Not rendered for nested dialogs unless forced.',
    Viewport: 'A positioning container for the popup that can be made scrollable.',
    Popup: 'The container for the dialog contents.',
    Title: 'A heading that labels the dialog. Renders an h2 element.',
    Description: 'A paragraph with additional information about the dialog. Renders a paragraph.',
    Close: 'A button that closes the dialog.',
  },
  props: {
    Root: {
      open: 'Whether the dialog is open. Use with `v-model:open`.',
      defaultOpen: { description: 'Whether the dialog is open initially.', default: 'false' },
      modal: {
        description:
          "Whether the dialog is modal. `true` traps focus, locks page scroll and hides outside content from assistive technology; `'trap-focus'` traps focus and hides outside content from assistive technology but leaves page scroll unlocked; `false` allows interacting with the rest of the page.",
        type: "boolean | 'trap-focus'",
      },
      disablePointerDismissal: {
        description:
          'Whether pressing outside the popup does not close the dialog. For non-modal dialogs it also keeps the dialog open when focus leaves it.',
        default: 'false',
      },
      handle: 'A handle from `Dialog.createHandle()` that connects detached triggers.',
      triggerId: 'Id of the trigger the dialog is open from. Use with `v-model:trigger-id`.',
      defaultTriggerId: 'Id of the trigger the dialog is open from initially.',
    },
    Trigger: {
      handle: 'A handle from `Dialog.createHandle()` that links this trigger to a root elsewhere.',
      payload: 'Data passed to the root slot as `payload` when this trigger opens the dialog.',
      nativeButton: {
        description:
          'Whether the rendered element is a native `<button>`. Set to `false` with `as`.',
        default: 'true',
      },
    },
    Portal: {
      container: 'Element, selector or shadow root to render into.',
      keepMounted: {
        description: 'Whether to keep the popup in the DOM while the dialog is closed.',
        default: 'false',
      },
    },
    Backdrop: {
      forceRender: {
        description: 'Whether to render the backdrop even when the dialog is nested.',
        default: 'false',
      },
    },
    Popup: {
      initialFocus:
        'Element to focus when the dialog opens: a ref, an element, `false` to leave focus alone, or a function receiving the interaction type. Defaults to the first tabbable element, or the popup on touch.',
      finalFocus:
        'Element to focus when the dialog closes, in the same forms as `initialFocus`. Defaults to the trigger or the element focused before opening.',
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
