# Input parity

Source: https://base-ui.com/react/components/input (API reference, fetched 2026-12-18).

| Item                                              | Base UI                                                                                                    | base-vui                                              | Status          |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | --------------- |
| Input part                                        | `<input>`                                                                                                  | `Input` (wraps `Field.Control`)                       | done            |
| `defaultValue`                                    | `string \| number \| string[]`                                                                             | same                                                  | done            |
| `value`                                           | controlled                                                                                                 | `modelValue` / `v-model`                              | done (mapped)   |
| `onValueChange`                                   | `(value, details)`                                                                                         | `valueChange` emit                                    | done (mapped)   |
| Data attributes                                   | `data-disabled`, `data-valid`, `data-invalid`, `data-dirty`, `data-touched`, `data-filled`, `data-focused` | same                                                  | done            |
| Input.State / `InputState`                        | `disabled`, `touched`, `dirty`, `valid`, `filled`, `focused`                                               | alias exported                                        | implemented now |
| `InputChangeEventReason`                          | `'none'`                                                                                                   | exported                                              | implemented now |
| `InputChangeEventDetails`                         | cancelable details                                                                                         | exported alias                                        | done            |
| `InputDataAttributes`                             | enum                                                                                                       | exported const map                                    | implemented now |
| Works in Field (label, validation, name fallback) | yes                                                                                                        | yes (name fallback implemented now in Field)          | done            |
| `InputProps`                                      | type                                                                                                       | exported                                              | done            |
| Input: `className` (string or state fn)           | prop                                                                                                       | `class` attr; state via data attributes / scoped slot | done (mapped)   |
| Input: `style` (object or state fn)               | prop                                                                                                       | `style` attr; state via scoped slot                   | done (mapped)   |
| Input: `render` (element or fn)                   | prop                                                                                                       | `as` / `asChild`                                      | done (mapped)   |
| Input: ref forwarding                             | `ref` to DOM element                                                                                       | template ref on the component / `asChild`             | done (mapped)   |

Summary: 12 done, 3 implemented now, 0 N/A.
