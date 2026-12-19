import type { ComponentDocs } from '../shared'

const label = 'Text used for typeahead when the text content of the item is not suitable.'
const nativeButton = 'Set to `true` when rendering a native `<button>`.'

export default {
  parts: {
    Root: 'Groups all parts of the menu and owns its open state. Renders no element.',
    Trigger:
      'The button that opens the menu. Can be rendered outside the root when connected with a `handle`.',
    Portal: 'Moves the popup to the end of the body while it is open.',
    Backdrop: 'An overlay below the menu.',
    Positioner: 'Positions the popup against the trigger.',
    Popup: 'The container for the menu items.',
    Arrow: 'Points at the trigger.',
    Item: 'An action in the menu. Closes the menu when clicked.',
    LinkItem: 'A menu item that navigates to another page. Renders an `<a>` element.',
    Group: 'Groups related items, labelled by a group label.',
    GroupLabel: 'A label for a group of items.',
    RadioGroup: 'Groups radio items and owns their value.',
    RadioItem: 'An item that selects one value of its radio group.',
    RadioItemIndicator: 'Shown while its radio item is selected, such as a dot.',
    CheckboxItem: 'An item that toggles a setting on or off.',
    CheckboxItemIndicator: 'Shown while its checkbox item is checked, such as a check mark.',
    SubmenuRoot: 'Groups the parts of a nested menu. Renders no element.',
    SubmenuTrigger: 'An item that opens a nested menu.',
    Separator: 'A visual divider between items or groups.',
    Viewport:
      'Animates the content of the popup when it changes, such as when another detached trigger opens it.',
    FilterProvider: 'Adds a filter query to the menu it wraps. Renders no element.',
    Input: 'A text input inside the popup that filters the items.',
    Clear: 'A button that clears the filter query. Rendered only while the query is not empty.',
    List: 'Wraps the items so other content, such as the filter input, can share the popup.',
    Empty: 'Shown when the filter query matches no items.',
  },
  props: {
    Root: {
      closeParentOnEsc:
        'Has no effect on `Menu.Root`. Set it on `Menu.SubmenuRoot` so Escape also closes the parent menu.',
    },
    CheckboxItem: { label, nativeButton },
    RadioItem: { label, nativeButton },
    SubmenuTrigger: { label, nativeButton },
    Separator: { orientation: 'The orientation of the separator.' },
  },
  events: {
    Root: {
      itemHighlighted: 'Emitted when the highlighted item changes, with the reason and the event.',
    },
    SubmenuRoot: {
      itemHighlighted: 'Emitted when the highlighted item changes, with the reason and the event.',
    },
    CheckboxItem: {
      checkedChange:
        'Emitted when the item is checked or unchecked, with the reason and the event.',
    },
    RadioGroup: {
      valueChange: 'Emitted when the selected value changes, with the reason and the event.',
    },
    FilterProvider: {
      valueChange: 'Emitted when the filter query changes, with the reason and the event.',
    },
  },
} satisfies ComponentDocs
