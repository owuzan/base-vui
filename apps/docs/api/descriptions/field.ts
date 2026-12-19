import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'Groups all parts of the field and owns its validation state. Its template ref exposes `validate()`.',
    Label: 'An accessible label, linked to the control of the field or of the enclosing item.',
    Control:
      'The text input to label and validate. Any base-vui input, such as Checkbox, Select or NumberField, also works inside a field.',
    Description:
      'A paragraph with additional information about the field, linked to the control with `aria-describedby`.',
    Item: 'Groups one checkbox or radio of a group with its own label and description.',
    Error:
      'An error message, rendered only while the field is invalid or its `match` condition holds.',
    Validity: 'Renders its scoped slot with the validity state of the field. Renders no element.',
  },
  props: {
    Root: {
      name: 'Identifies the field when a form is submitted. Takes precedence over `name` on the control.',
      disabled: {
        description:
          'Whether the field ignores user interaction. Takes precedence over `disabled` on the control.',
        default: 'false',
      },
      validate:
        'A function that returns an error string or an array of them, or `null` when the value is valid. May return a promise; with `validationMode="onSubmit"` it does not hold the submit.',
      validationMode: {
        description:
          'When the field validates: on submit (then on every change), on blur or on every change. Takes precedence over the mode on `Form`.',
        default: "'onSubmit'",
      },
      validationDebounceTime: {
        description:
          'How long to wait between `validate` calls with `validationMode="onChange"`, in milliseconds.',
        default: '0',
      },
      invalid: 'Whether the field is invalid. Useful when an external library owns the state.',
      dirty:
        'Whether the value differs from its initial value. Useful when an external library owns the state.',
      touched:
        'Whether the control has been focused and blurred. Useful when an external library owns the state.',
    },
    Label: {
      nativeLabel: {
        description:
          'Whether the part renders a native `<label>`. Set it to `false` with `as="div"` for controls that are not labelable, such as a Select trigger; clicks then focus the control.',
        default: 'true',
      },
    },
    Control: {
      name: 'Identifies the control when a form is submitted. `name` on `Field.Root` takes precedence.',
      modelValue: 'The value of the input (`v-model`). Leave it unset to keep the value internal.',
      defaultValue: 'The initial value when uncontrolled.',
    },
    Item: {
      disabled: {
        description:
          'Whether the wrapped control ignores user interaction. `disabled` on `Field.Root` takes precedence.',
        default: 'false',
      },
    },
    Error: {
      match:
        'Shows the message only for this `ValidityState` key, such as `valueMissing`. `true` always shows it, so an external library can control it.',
    },
  },
  events: {
    Control: {
      valueChange:
        'Emitted when the user changes the value, with the change details. Call `details.cancel()` to reject the change.',
    },
  },
} satisfies ComponentDocs
