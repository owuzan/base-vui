# CheckboxGroup parity

Source: https://base-ui.com/react/components/checkbox-group (API reference, fetched 2026-12-18).

| Item                                                             | Base UI                                    | base-vui                                              | Status          |
| ---------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------- | --------------- |
| CheckboxGroup part                                               | `<div role=group>`                         | same                                                  | done            |
| `defaultValue`                                                   | `string[]`                                 | same                                                  | done            |
| `value`                                                          | controlled                                 | `modelValue` / `v-model`                              | done (mapped)   |
| `onValueChange`                                                  | `(value, details)`                         | `valueChange` emit                                    | done (mapped)   |
| `allValues`                                                      | `string[]`                                 | same                                                  | done            |
| `disabled`                                                       | `boolean`                                  | same                                                  | done            |
| `id`                                                             | element id                                 | same                                                  | done            |
| Parent checkbox cycle (mixed -> all -> none -> partial)          | yes                                        | yes                                                   | done            |
| Data attributes                                                  | `data-disabled` (+ field validity mapping) | `data-disabled` + field state attributes              | done            |
| State / `CheckboxGroupState`                                     | field state + `disabled`                   | field state + `disabled` + `value`                    | implemented now |
| `CheckboxGroupChangeEventReason`                                 | `'none'`                                   | exported                                              | implemented now |
| `CheckboxGroupChangeEventDetails`                                | cancelable, shared with the checkbox       | same                                                  | implemented now |
| `CheckboxGroupDataAttributes`                                    | enum                                       | exported const map                                    | implemented now |
| Field / Form integration (label, name, validation, dirty/filled) | yes                                        | yes                                                   | done            |
| Checkbox identified by `name` when `value` omitted               | yes                                        | yes                                                   | implemented now |
| CheckboxGroup: `className` (string or state fn)                  | prop                                       | `class` attr; state via data attributes / scoped slot | done (mapped)   |
| CheckboxGroup: `style` (object or state fn)                      | prop                                       | `style` attr; state via scoped slot                   | done (mapped)   |
| CheckboxGroup: `render` (element or fn)                          | prop                                       | `as` / `asChild`                                      | done (mapped)   |
| CheckboxGroup: ref forwarding                                    | `ref` to DOM element                       | template ref on the component / `asChild`             | done (mapped)   |

Summary: 14 done, 5 implemented now, 0 N/A.
