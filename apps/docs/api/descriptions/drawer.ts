import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Provider:
      'Tracks the drawers inside it so `Indent` and `IndentBackground` can react to them. Renders no element.',
    IndentBackground: 'A background shown behind the indented app while a drawer is open.',
    Indent: 'Wraps the app content that scales back while a drawer is open.',
    Root: 'Groups all parts of the drawer and owns its open state and snap point. Renders no element.',
    Trigger: 'A button that opens the drawer.',
    SwipeArea:
      'An invisible edge region that opens the drawer when swiped in the opening direction.',
    VirtualKeyboardProvider:
      'Measures the software keyboard and keeps focused fields in drawers inside it visible. Renders no element.',
    Portal: 'Moves the drawer to the end of the body while it is open.',
    Backdrop: 'An overlay below the drawer that fades with the swipe progress.',
    Viewport: 'A container for the popup that carries the keyboard inset.',
    Popup: 'The drawer panel. Handles swipe to dismiss and snap points.',
    Content:
      'A container for the content of the drawer. Mouse drags inside it select text instead of swiping.',
    Title: 'A heading that labels the drawer.',
    Description: 'A paragraph with additional information about the drawer.',
    Close: 'A button that closes the drawer.',
  },
  props: {
    Root: {
      open: 'Whether the drawer is open (controlled, `v-model:open`).',
      defaultOpen: 'Whether the drawer is initially open (uncontrolled).',
      handle: {
        description: 'Connects detached triggers created with `Drawer.createHandle()`.',
        type: 'DrawerHandle<Payload>',
      },
    },
    Trigger: {
      handle: {
        description: 'Handle of the drawer to open, for triggers rendered outside their `Root`.',
        type: 'DrawerHandle<Payload>',
      },
    },
    Backdrop: {
      forceRender: 'Render the backdrop even when the drawer is nested in another drawer.',
    },
  },
  events: {
    Root: {
      snapPointChange: 'Emitted when the active snap point changes, with the reason and the event.',
    },
  },
} satisfies ComponentDocs
