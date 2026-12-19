import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'Groups all parts of the slider and owns its value. Renders a <div> with role="group".',
    Label: 'A label for the slider. Clicking it focuses the first thumb.',
    Value: 'Displays the current value as formatted text, or a range joined by a dash.',
    Control: 'The interactive area that responds to pointer presses and drags.',
    Track: 'Contains the indicator and thumbs and sets the range of their positions.',
    Indicator: 'Fills the track from the start to the value, or between the thumbs of a range.',
    Thumb: 'A draggable handle with a hidden range input that receives focus and keys.',
  },
  props: {
    Root: {
      min: { description: 'The lowest value.', default: '0' },
      max: { description: 'The highest value.', default: '100' },
      step: {
        description: 'The granularity of the value; values snap to multiples of it.',
        default: '1',
      },
      orientation: { description: 'The direction the slider runs in.', default: "'horizontal'" },
      disabled: 'Whether the slider ignores user interaction.',
    },
    Thumb: {
      disabled: 'Whether this thumb ignores user interaction.',
      ariaLabel: 'The accessible name of the input, when there is no visible label.',
      ariaLabelledby: 'Id of the element that labels the input.',
      ariaValuetext: 'A readable text alternative for the current value.',
      tabIndex: 'The tab index of the input.',
    },
  },
  events: {
    Root: {
      valueChange:
        'Emitted on every change while dragging or using the keyboard, with the reason and the event.',
      valueCommitted:
        'Emitted when the user finishes an interaction, such as releasing the pointer or pressing a key.',
    },
    Thumb: {
      focus: 'Emitted when the input receives focus.',
      blur: 'Emitted when the input loses focus.',
      keydown: 'Emitted on keydown in the input, before the slider handles the key.',
    },
  },
} satisfies ComponentDocs
