import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'Groups all parts of the combobox and owns its value, query and open state. Renders no element.',
    Label: 'A label for the combobox, linked to the input or the trigger.',
    InputGroup: 'Wraps the input and its buttons, and serves as the anchor for the popup.',
    Input: 'The text input that filters the items.',
    Trigger: 'A button that opens the popup.',
    Icon: 'An icon that marks the control as a combobox, such as a chevron.',
    Clear:
      'A button that clears the value and the query. Mounted while there is something to clear.',
    Value:
      'The label of the selected value, or the placeholder. With a scoped slot, renders the value itself.',
    Chips: 'Holds the chips of a multiple selection, together with the input.',
    Chip: 'A selected value in a multiple selection.',
    ChipRemove: 'A button that removes its chip from the selection.',
    Portal: 'Moves the popup to the end of the body while it is open.',
    Backdrop: 'An overlay below the popup.',
    Positioner: 'Positions the popup against the input group, the input or the trigger.',
    Popup: 'The container for the list.',
    Arrow: 'Points at the anchor of the popup.',
    Status: 'A live region that announces status messages, such as loading progress.',
    Empty:
      'Shows its content only while no items match the query. Announced to assistive technology.',
    List: 'The list of items. With items on the root, its scoped slot renders once per matching item or group.',
    Row: 'A row of items in a grid layout.',
    Item: 'An option in the list.',
    ItemIndicator: 'Shown while its item is selected, such as a check mark.',
    Group: 'Groups related items with a label.',
    GroupLabel: 'A label for a group of items.',
    Collection: 'Renders the matching items of its group through a scoped slot.',
    Separator: 'A visual divider between items or groups.',
  },
  props: {
    Root: {
      readOnly:
        'Whether the value can be read but not changed. The popup still opens and can be navigated.',
    },
  },
  events: {
    Root: {
      valueChange: 'Emitted when the value changes, with the reason and the event.',
      inputValueChange: 'Emitted when the query changes, with the reason and the event.',
      itemHighlighted:
        'Emitted when the highlighted item changes, with the reason, the event and its index.',
    },
  },
} satisfies ComponentDocs
