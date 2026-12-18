import type { PropRow } from '~/components/doc/PropsTable.vue'

const asProps: PropRow[] = [
  {
    name: 'as',
    type: 'string | Component',
    description: 'The element or component rendered by the part.',
  },
  {
    name: 'asChild',
    type: 'boolean',
    default: 'false',
    description: 'Merge the part props onto its only child instead of rendering an element.',
  },
]

export interface ApiPart {
  id: string
  name: string
  description: string
  rows: PropRow[]
}

export const selectApi: ApiPart[] = [
  {
    id: 'api-root',
    name: 'Root',
    description: 'Groups all parts of the select and owns its value. Renders no element.',
    rows: [
      {
        name: 'v-model',
        type: 'unknown',
        description: 'The selected value. An array when multiple is set.',
      },
      {
        name: 'defaultValue',
        type: 'unknown',
        description: 'The initial value when uncontrolled.',
      },
      { name: 'v-model:open', type: 'boolean', description: 'Whether the popup is open.' },
      {
        name: 'defaultOpen',
        type: 'boolean',
        default: 'false',
        description: 'Whether the popup is initially open when uncontrolled.',
      },
      {
        name: 'items',
        type: 'Record<string, string> | { label, value }[]',
        description: 'Labels for each value, used by Select.Value before the popup has mounted.',
      },
      {
        name: 'multiple',
        type: 'boolean',
        default: 'false',
        description: 'Allow more than one item to be selected.',
      },
      {
        name: 'modal',
        type: 'boolean',
        default: 'true',
        description: 'Lock page scroll and block outside interaction while open.',
      },
      {
        name: 'name',
        type: 'string',
        description: 'Name of the hidden input submitted with a form.',
      },
      { name: 'required', type: 'boolean', default: 'false', description: 'Require a value.' },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Ignore interaction.' },
      {
        name: 'readOnly',
        type: 'boolean',
        default: 'false',
        description: 'Show the value but prevent changes.',
      },
      {
        name: '@value-change',
        type: '(value, details) => void',
        description: 'Called when the value changes, with the reason and the event.',
      },
      {
        name: '@open-change',
        type: '(open, details) => void',
        description: 'Called when the popup opens or closes.',
      },
    ],
  },
  {
    id: 'api-trigger',
    name: 'Trigger',
    description: 'The button that opens the popup. Renders a <button>.',
    rows: [
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Ignore interaction. Combined with the Root disabled prop.',
      },
      {
        name: 'nativeButton',
        type: 'boolean',
        default: 'true',
        description: 'Set to false when rendering something other than a native button.',
      },
      ...asProps,
    ],
  },
  {
    id: 'api-value',
    name: 'Value',
    description: 'The text of the selected item. Renders a <span>.',
    rows: [
      { name: 'placeholder', type: 'string', description: 'Text shown when nothing is selected.' },
      ...asProps,
    ],
  },
  {
    id: 'api-positioner',
    name: 'Positioner',
    description: 'Positions the popup against the trigger. Renders a <div>.',
    rows: [
      {
        name: 'alignItemWithTrigger',
        type: 'boolean',
        default: 'true',
        description: 'Overlap the trigger so the selected item lines up with the value.',
      },
      {
        name: 'side',
        type: "'top' | 'bottom' | 'left' | 'right'",
        default: "'bottom'",
        description: 'Preferred side when not aligned with the trigger.',
      },
      {
        name: 'align',
        type: "'start' | 'center' | 'end'",
        default: "'center'",
        description: 'Alignment along the chosen side.',
      },
      {
        name: 'sideOffset',
        type: 'number',
        default: '0',
        description: 'Gap from the trigger in px.',
      },
      ...asProps,
    ],
  },
  {
    id: 'api-popup',
    name: 'Popup',
    description: 'The container for the list of items. Renders a <div>.',
    rows: [
      {
        name: 'finalFocus',
        type: 'HTMLElement | (() => HTMLElement) | false',
        description: 'Element focused when the popup closes. Defaults to the trigger.',
      },
      ...asProps,
    ],
  },
  {
    id: 'api-item',
    name: 'Item',
    description: 'An option in the list. Renders a <div>.',
    rows: [
      { name: 'value', type: 'unknown', description: 'The value this item represents.' },
      {
        name: 'label',
        type: 'string',
        description: 'Text used for typeahead. Defaults to the item text.',
      },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Ignore interaction.' },
      ...asProps,
    ],
  },
  {
    id: 'api-item-indicator',
    name: 'ItemIndicator',
    description: 'Shown while its item is selected. Renders a <span>.',
    rows: [
      {
        name: 'keepMounted',
        type: 'boolean',
        default: 'false',
        description: 'Keep the indicator in the DOM while the item is not selected.',
      },
      ...asProps,
    ],
  },
]
