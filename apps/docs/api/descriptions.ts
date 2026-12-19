/**
 * Prose for the API tables. Types and defaults come from the library source (see `plugin.ts`);
 * these entries fill in props the source leaves undocumented and describe each part.
 * The build fails when a prop, event or part has no description.
 */
export type PropDoc = string | { description?: string; type?: string; default?: string }

export const commonProps: Record<string, PropDoc> = {
  disabled: 'Whether the part ignores user interaction.',
  required: 'Whether a value must be chosen before the owning form can be submitted.',
  id: 'Id of the rendered element. Generated when omitted.',
  anchor: 'Element, virtual element or ref to position against. Defaults to the trigger.',
  side: 'Side of the anchor to place the popup on.',
  align: 'Alignment of the popup along the chosen side.',
  sideOffset: {
    description: 'Gap between the anchor and the popup in px, or a function that returns it.',
    default: '0',
  },
  alignOffset: {
    description: 'Shift along the alignment axis in px, or a function that returns it.',
    default: '0',
  },
  collisionPadding: {
    description: 'Space in px kept between the popup and the edges of the collision boundary.',
    default: '5',
  },
  collisionBoundary: {
    description: 'Element or area the popup is kept inside of.',
    default: "'clippingAncestors'",
  },
  collisionAvoidance: {
    description: 'How the popup avoids collisions on each axis: flip, shift or none.',
    type: "{ side?: 'flip' | 'shift' | 'none', align?: 'flip' | 'shift' | 'none', fallbackAxisSide?: 'start' | 'end' | 'none' }",
    default: "{ side: 'flip', align: 'flip', fallbackAxisSide: 'end' }",
  },
  sticky: {
    description: 'Keep the popup in view while its anchor scrolls out of the boundary.',
    default: 'false',
  },
  arrowPadding: {
    description: 'Minimum space in px between the arrow and the edges of the popup.',
    default: '5',
  },
  positionMethod: { description: 'CSS position used to place the popup.', default: "'absolute'" },
  as: { type: 'string | Component' },
}

export const commonEvents: Record<string, string> = {
  openChange: 'Emitted when the popup opens or closes, with the reason and the event.',
  openChangeComplete: 'Emitted after the open or close transition has finished.',
}

interface ComponentDocs {
  parts: Record<string, string>
  props?: Record<string, Record<string, PropDoc>>
  events?: Record<string, Record<string, string>>
}

export const components: Record<string, ComponentDocs> = {
  select: {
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
        itemHighlighted:
          'Emitted when the highlighted item changes, with the reason and the event.',
      },
      FilterProvider: { valueChange: 'Emitted when the filter query changes.' },
    },
  },
}
