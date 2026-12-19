# ToggleGroup parity

Source: https://base-ui.com/react/components/toggle-group (API reference, fetched 2026-12-18).

| item                                                                                   | Base UI                           | base-vui                                         | status          |
| -------------------------------------------------------------------------------------- | --------------------------------- | ------------------------------------------------ | --------------- |
| ToggleGroup part                                                                       | `<div>` `role=group`              | `ToggleGroup`                                    | done            |
| `value` / `defaultValue`                                                               | `string[]`                        | `modelValue` (`v-model`) / `defaultValue`        | done            |
| `onValueChange(groupValue, details)`                                                   | callback                          | `valueChange` emit + `update:modelValue`         | done            |
| `loopFocus`                                                                            | `true`                            | prop                                             | done            |
| `multiple`                                                                             | `false`                           | prop                                             | done            |
| `disabled`                                                                             | `false`                           | prop                                             | done            |
| `orientation`                                                                          | `horizontal`                      | prop                                             | done            |
| `data-orientation`, `data-disabled`, `data-multiple`                                   | attrs                             | attrs                                            | done            |
| State `disabled`, `multiple`, `orientation`                                            | state                             | slot props                                       | done            |
| ToggleGroup change details: `reason`, `event`                                          | `'none'`                          | emit 2nd argument                                | done            |
| ToggleGroup change details: `cancel()` / `isCanceled`                                  | cancels the state change          | honored (state not updated)                      | implemented now |
| ToggleGroup change details: `allowPropagation()` / `isPropagationAllowed`              | present                           | present (`createChangeDetails`)                  | implemented now |
| ToggleGroup change details: `trigger`                                                  | element that triggered the change | set from the event target element                | implemented now |
| Keyboard: roving focus with arrows, Home/End, RTL; Toolbar takes over inside a Toolbar | yes                               | yes                                              | done            |
| `ToggleGroupDataAttributes`, `ToggleGroupChangeEventReason`                            | exports                           | exported                                         | implemented now |
| `className` (string / state fn)                                                        | prop                              | `class` + data attributes / slot state           | done            |
| `style` (object / state fn)                                                            | prop                              | `style` attr (merged)                            | done            |
| `render` prop                                                                          | prop                              | `as` / `asChild`                                 | done            |
| `ref`                                                                                  | React ref                         | template ref (element forwarded via `Primitive`) | done            |

Summary: 15 done, 4 implemented now, 0 N/A.
