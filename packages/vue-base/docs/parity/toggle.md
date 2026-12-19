# Toggle parity

Source: https://base-ui.com/react/components/toggle (API reference, fetched 2026-12-18).

| item                                                                 | Base UI                           | base-vui                                         | status          |
| -------------------------------------------------------------------- | --------------------------------- | ------------------------------------------------ | --------------- |
| Toggle part                                                          | `<button>`                        | `Toggle` (`aria-pressed`)                        | done            |
| `pressed` / `defaultPressed`                                         | controlled / `false`              | `pressed` (`v-model:pressed`) / `defaultPressed` | done            |
| `onPressedChange(pressed, details)`                                  | callback                          | `pressedChange` emit + `update:pressed`          | done            |
| `value`                                                              | identifies the toggle in a group  | prop                                             | done            |
| `nativeButton`                                                       | `true`                            | prop                                             | done            |
| `disabled`                                                           | `false`                           | prop (OR-ed with group)                          | done            |
| `data-pressed`, `data-disabled`                                      | attrs                             | attrs                                            | done            |
| State `pressed`, `disabled`                                          | state                             | slot props                                       | done            |
| Toggle change details: `reason`, `event`                             | `'none'`                          | emit 2nd argument                                | done            |
| Toggle change details: `cancel()` / `isCanceled`                     | cancels the state change          | honored (state not updated)                      | implemented now |
| Toggle change details: `allowPropagation()` / `isPropagationAllowed` | present                           | present (`createChangeDetails`)                  | implemented now |
| Toggle change details: `trigger`                                     | element that triggered the change | set from the event target element                | implemented now |
| Cancel inside a ToggleGroup skips the group update                   | behavior                          | same (details object shared with group)          | implemented now |
| Keyboard: Enter/Space                                                | yes                               | yes (also for non-native elements)               | done            |
| `ToggleDataAttributes`, `ToggleChangeEventReason`                    | exports                           | exported                                         | implemented now |
| `className` (string / state fn)                                      | prop                              | `class` + data attributes / slot state           | done            |
| `style` (object / state fn)                                          | prop                              | `style` attr (merged)                            | done            |
| `render` prop                                                        | prop                              | `as` / `asChild`                                 | done            |
| `ref`                                                                | React ref                         | template ref (element forwarded via `Primitive`) | done            |

Summary: 14 done, 5 implemented now, 0 N/A.
