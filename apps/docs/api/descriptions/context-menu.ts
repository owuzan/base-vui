import type { ComponentDocs } from '../shared'

const label = 'Text used for typeahead when the text content of the item is not suitable.'
const nativeButton = 'Set to `true` when rendering a native `<button>`.'
const itemHighlighted = 'Emitted when the highlighted item changes, with the reason and the event.'

export default {
  parts: {
    Root: 'Groups all parts of the context menu and owns its open state. Renders no element.',
    Trigger:
      'The area that opens the menu on right click or long press. Renders a `<div>` element.',
    Portal: 'Moves the popup to the end of the body while it is open.',
    Backdrop: 'An overlay below the menu.',
    Positioner: 'Positions the popup at the pointer, or against its trigger for submenus.',
    Popup: 'The container for the menu items.',
    Arrow: 'Points at the anchor of the popup.',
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
  },
  props: {
    Root: {
      disabled: 'Whether the context menu ignores right clicks and long presses.',
    },
    Positioner: {
      anchor:
        'Element, virtual element or ref to position against. Defaults to the pointer for the root menu and to the submenu trigger for submenus.',
      sideOffset: {
        description:
          'Gap between the anchor and the popup in px, or a function that returns it. Root context menus overlap the pointer slightly unless `side` or a centered `align` is set.',
        default: '-5 (root), 0 (submenus)',
      },
      alignOffset: {
        description:
          'Shift along the alignment axis in px, or a function that returns it. Uses the same root default as `sideOffset`.',
        default: '2 (root), 0 (submenus)',
      },
      arrowPadding: {
        description: 'Minimum space in px between the arrow and the edges of the popup.',
        default: '0 (root), 5 (submenus)',
      },
      positionMethod: {
        description:
          'Ignored: every positioner in a context menu uses `fixed`, so the menu stays at the pointer while the page scrolls.',
        default: "'fixed'",
      },
    },
    CheckboxItem: { label, nativeButton },
    RadioItem: { label, nativeButton },
    SubmenuTrigger: { label, nativeButton },
    Separator: { orientation: 'The orientation of the separator.' },
  },
  events: {
    Root: { itemHighlighted },
    SubmenuRoot: { itemHighlighted },
    CheckboxItem: {
      checkedChange:
        'Emitted when the item is checked or unchecked, with the reason and the event.',
    },
    RadioGroup: {
      valueChange: 'Emitted when the selected value changes, with the reason and the event.',
    },
  },
} satisfies ComponentDocs
