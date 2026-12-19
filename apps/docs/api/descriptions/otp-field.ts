import type { ComponentDocs } from '../shared'

export default {
  parts: {
    Root: 'Groups the slots of the code and owns its value. Renders a <div role="group"> and a hidden <input> for forms and autofill.',
    Input: 'A single-character slot. Render one per character, in order.',
    Separator: 'A visual divider between groups of slots.',
  },
  props: {
    Root: {
      id: 'Id of the first slot, so a <label for> can point at it. Later slots get {id}-2, {id}-3 and so on.',
      name: 'Name of the field, submitted with the form. The Field.Root name takes precedence.',
      modelValue: 'The code, bound with v-model.',
      defaultValue: 'The initial code when uncontrolled.',
      length: 'How many characters the code has. Render the same number of inputs.',
      autoComplete:
        'The autocomplete hint on the first slot and the hidden input, so browsers can offer codes from messages.',
      autoSubmit: 'Whether to submit the owning form once every slot is filled.',
      form: 'Id of a form outside the component that the slots and the hidden input belong to.',
      inputMode: 'The virtual keyboard to show. Defaults to one that matches validationType.',
      mask: 'Whether to obscure the characters, like a password input.',
      normalizeValue:
        'Transforms the value after whitespace and validationType filtering, for typed, pasted, default and controlled values. Keep it idempotent.',
      validationType:
        "Which characters the slots accept. Use 'none' when normalizeValue owns the rule.",
      readOnly: 'Whether the code can be read and navigated but not changed.',
      required: 'Whether every slot must be filled before the owning form can be submitted.',
    },
  },
  events: {
    Root: {
      valueChange:
        'Emitted when the code changes, with the reason (input-change, input-paste, input-clear or keyboard) and the event. Cancelable.',
      valueComplete:
        'Emitted when the last slot is filled, or when a full code is pasted, with the reason and the event.',
      valueInvalid:
        'Emitted with the raw text when typed or pasted characters are rejected or do not fit.',
    },
  },
} satisfies ComponentDocs
