import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'Groups all parts of the navigation menu and owns the open item. Renders a nav element, or a div when nested in another menu.',
    List: 'Contains the top-level items and moves focus between them with the arrow keys.',
    Item: 'An item in the list: a trigger with its content, or a single link.',
    Trigger: 'The button that opens the content of its item.',
    Icon: 'An icon inside the trigger that shows whether its content is open, such as a chevron.',
    Content: 'The panel of links for an item, rendered inside the viewport while its item is open.',
    Link: 'A navigation link, in the list or inside a content panel.',
    Portal: 'Moves the popup to the end of the body while it is open.',
    Backdrop: 'An overlay below the popup.',
    Positioner: 'Positions the popup against the active trigger.',
    Popup: 'The container that holds the viewport and takes the size of the active content.',
    Viewport: 'The clipping area the active content is rendered into.',
    Arrow: 'Points at the active trigger and follows it as the open item changes.',
  },
  props: {
    Root: {
      orientation: {
        description:
          'Direction of the list. It sets the arrow keys that move between items and the key that opens a content panel.',
        default: "'horizontal'",
      },
      delay: { description: 'How long to wait in ms before opening on hover.', default: '50' },
      closeDelay: {
        description: 'How long to wait in ms before closing after the pointer leaves.',
        default: '50',
      },
    },
  },
  events: {
    Root: {
      valueChange:
        'Emitted when an item opens or the menu closes, with the reason and the event. Call `details.cancel()` to keep the current value or `details.preventUnmountOnClose()` to animate the close yourself.',
    },
  },
} satisfies ComponentDocs
