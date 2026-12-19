import type { ComponentDocs } from '../shared'

const nativeButton = {
  description: 'Whether the rendered element is a native `<button>`. Set to `false` with `as`.',
  default: 'true',
}

export default {
  parts: {
    Root: 'Groups all parts of the popover and owns its open state. Renders no element.',
    Trigger:
      'A button that opens the popover. Can live outside the root when connected with a `handle`.',
    Portal: 'Moves the popup to the end of the body while the popover is open.',
    Backdrop: 'An overlay below the popup.',
    Positioner: 'Positions the popup against the trigger.',
    Popup: 'The container for the popover contents.',
    Arrow: 'Points at the trigger.',
    Title: 'A heading that labels the popover. Renders an h2 element.',
    Description: 'A paragraph with additional information about the popover.',
    Close: 'A button that closes the popover.',
    Viewport:
      'Animates the contents of the popup when another trigger opens it. Only needed for content transitions between triggers.',
  },
  props: {
    Root: {
      open: 'Whether the popover is open. Use with `v-model:open`.',
      defaultOpen: { description: 'Whether the popover is open initially.', default: 'false' },
      modal: {
        description:
          "Whether the popover is modal. `true` traps focus, locks page scroll and blocks outside pointer interaction; `'trap-focus'` only traps focus; `false` leaves the page interactive. Focus is trapped only while a `Popover.Close` is rendered in the popup.",
        type: "boolean | 'trap-focus'",
        default: 'false',
      },
      handle: 'A handle from `Popover.createHandle()` that connects detached triggers.',
      triggerId: 'Id of the trigger the popover is anchored to. Use with `v-model:trigger-id`.',
      defaultTriggerId: 'Id of the trigger an initially open popover is anchored to.',
      actionsRef:
        'Receives the imperative `close` and `unmount` actions: a ref object, or a callback in templates.',
    },
    Trigger: {
      handle: 'A handle from `Popover.createHandle()` that links this trigger to a root elsewhere.',
      payload: 'Data passed to the root slot as `payload` when this trigger opens the popover.',
      openOnHover: {
        description: 'Whether the popover also opens when the trigger is hovered.',
        default: 'false',
      },
      delay: {
        description: 'How long to wait before opening on hover, in milliseconds.',
        default: '300',
      },
      closeDelay: {
        description: 'How long to wait before closing after the pointer leaves, in milliseconds.',
        default: '0',
      },
      nativeButton,
    },
    Portal: {
      container: 'Element, selector or shadow root to render into.',
      keepMounted: {
        description: 'Whether to keep the popup in the DOM while the popover is closed.',
        default: 'false',
      },
    },
    Popup: {
      initialFocus:
        'Element to focus when the popover opens: a ref, an element, `false` to leave focus alone, or a function receiving the interaction type. Defaults to the first tabbable element, or the popup on touch.',
      finalFocus:
        'Element to focus when the popover closes, in the same forms as `initialFocus`. Defaults to the trigger.',
    },
    Close: { nativeButton },
  },
} satisfies ComponentDocs
