import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Form: 'A native form element that validates its fields on submit, focuses the first invalid one and shows errors from outside, such as a server. Renders a <form> element with novalidate. Its template ref exposes validate(fieldName?), which validates every field or the named one without submitting.',
  },
  props: {
    Form: {
      errors:
        'Errors from outside the form, such as a server, keyed by the name of each Field.Root. An error is cleared as soon as its field changes.',
      validationMode: {
        description:
          "When the fields validate: on submit, then on every change after the first submit attempt ('onSubmit'), on blur ('onBlur') or on every change ('onChange'). A validationMode on Field.Root takes precedence.",
        default: "'onSubmit'",
      },
      onFormSubmit: {
        description:
          'Called on a valid submit with the field values as an object, keyed by name, and the event details. The native submit is prevented, so the page does not reload. Bind it with :on-form-submit to infer the type of the values from the handler.',
        type: '(values: FormValues, details: FormSubmitEventDetails) => void',
      },
    },
  },
} satisfies ComponentDocs
