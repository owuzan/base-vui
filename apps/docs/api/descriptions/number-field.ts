import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'Groups all parts of the number field and owns its value. Renders a <div> and a hidden <input> for forms.',
    ScrubArea:
      'An area that changes the value when dragged with the pointer, usually wrapping the label.',
    ScrubAreaCursor:
      'A custom cursor shown while scrubbing, rendered in a portal. Hidden on touch input and in WebKit browsers.',
    Group: 'Groups the input with the increment and decrement buttons.',
    Decrement: 'A button that decreases the value. Hold it to keep stepping.',
    Input: 'The text input that shows the formatted value and accepts typing.',
    Increment: 'A button that increases the value. Hold it to keep stepping.',
  },
  props: {
    Root: {
      name: 'Name of the field, submitted with the form.',
      form: 'Id of a form outside the component that the hidden input belongs to.',
      modelValue: 'The value, bound with v-model. null means the field is empty.',
      defaultValue: 'The initial value when uncontrolled.',
      min: 'The smallest value the field accepts.',
      max: 'The largest value the field accepts.',
      step: "How much the value changes on a step. 'any' turns off native step validation.",
      smallStep: 'How much the value changes on a step while Alt is held.',
      largeStep: 'How much the value changes on a step while Shift is held.',
      snapOnStep: 'Whether stepping snaps the value to the nearest multiple of the step.',
      allowOutOfRange:
        'Whether typed values outside min and max are kept instead of clamped. Steps always clamp.',
      allowWheelScrub:
        'Whether the mouse wheel changes the value while the input is focused and hovered.',
      format: 'Intl.NumberFormat options used to format and parse the value.',
      locale: 'Locale used to format and parse the value. Defaults to the user locale.',
      readOnly: 'Whether the value can be read but not changed.',
    },
    ScrubArea: {
      direction: 'The pointer movement axis that changes the value.',
      pixelSensitivity: 'How many pixels the pointer must move to change the value by one step.',
      teleportDistance:
        'Distance from the press point at which the cursor wraps to the other side. Defaults to the viewport edges.',
    },
    ScrubAreaCursor: {
      container: 'Element or selector to render the cursor into.',
    },
    Decrement: {
      nativeButton:
        'Whether the part renders a native <button>. Set to false with a non-button as.',
    },
    Increment: {
      nativeButton:
        'Whether the part renders a native <button>. Set to false with a non-button as.',
    },
    Input: {
      ariaRoledescription: 'The role description announced by screen readers.',
    },
  },
  events: {
    Root: {
      valueChange:
        'Emitted when the value changes, with the reason, the step direction and the event. Cancelable.',
      valueCommitted:
        'Emitted when a change is committed: on blur, after a step or a press-and-hold, after scrubbing or a wheel turn.',
    },
  },
} satisfies ComponentDocs
