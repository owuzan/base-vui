import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'Groups all parts of the autocomplete and owns the input text. Renders no element.',
    Input: 'The text input that filters the suggestions and holds the value.',
    InputGroup: 'Wraps the input with its clear and trigger buttons.',
    Trigger: 'A button that toggles the popup.',
    Icon: 'An icon that marks the input as an autocomplete, such as a chevron.',
    Clear: 'A button that clears the input. Shown while the input has text.',
    Value: 'Renders the current input text, for example in the empty state.',
    Portal: 'Moves the popup to the end of the body while it is open.',
    Backdrop: 'An overlay below the popup.',
    Positioner: 'Positions the popup against the input.',
    Popup: 'The container for the suggestions.',
    Arrow: 'Points at the input.',
    List: 'The list of suggestions. Renders its slot once per filtered item or group.',
    Item: 'A suggestion in the list. Choosing it fills the input.',
    Group: 'Groups related suggestions with a label.',
    GroupLabel: 'A label for a group of suggestions.',
    Collection: 'Renders its slot once per item of the surrounding group.',
    Row: 'A row of items in a grid layout.',
    Separator: 'A visual divider between items or groups.',
    Status: 'A polite live region for status messages, such as loading or result counts.',
    Empty: 'Shown when no suggestions match the input text.',
  },
  props: {
    Root: {
      readOnly:
        'Whether the input text is locked. The popup still opens and can be browsed, but items cannot be chosen.',
    },
    Value: {
      placeholder:
        'Not used by Autocomplete, which always renders the input text. Put fallback content in the slot instead.',
    },
  },
  events: {
    Root: {
      valueChange: 'Emitted when the input text changes, with the reason and the event.',
      itemHighlighted: 'Emitted when the highlighted item changes, with the reason and the event.',
    },
  },
} satisfies ComponentDocs
