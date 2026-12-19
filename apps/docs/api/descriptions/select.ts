import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'Groups all parts of the select and owns its value. Renders no element.',
    Label: 'A label for the select, linked to the trigger.',
    Trigger: 'The button that opens the popup.',
    Value: 'The text of the selected item, or the placeholder.',
    Icon: 'An icon that marks the trigger as a select, such as a chevron.',
    Portal: 'Moves the popup to the end of the body while it is open.',
    Backdrop: 'An overlay below the popup.',
    Positioner: 'Positions the popup against the trigger.',
    Popup: 'The container for the list of items.',
    List: 'The scrolling list of items inside the popup.',
    Item: 'An option in the list.',
    ItemText:
      'The text of an item, used to align it with the value when the popup overlaps the trigger.',
    ItemIndicator: 'Shown while its item is selected, such as a check mark.',
    Group: 'Groups related items with a label.',
    GroupLabel: 'A label for a group of items.',
    ScrollUpArrow: 'Scrolls the list up while hovered, shown when there are items above.',
    ScrollDownArrow: 'Scrolls the list down while hovered, shown when there are items below.',
    Arrow: 'Points at the trigger. Hidden while the popup overlaps the trigger.',
    Separator: 'A visual divider between items or groups.',
    FilterProvider: 'Adds a filter query to the select. Renders no element.',
    Input: 'A text input inside the popup that filters the items.',
    Clear: 'A button that clears the selected value.',
    Empty: 'Shown when the filter matches no items.',
  },
  events: {
    Root: {
      valueChange: 'Emitted when the value changes, with the reason and the event.',
      itemHighlighted: 'Emitted when the highlighted item changes, with the reason and the event.',
    },
    FilterProvider: { valueChange: 'Emitted when the filter query changes.' },
  },
} satisfies ComponentDocs
