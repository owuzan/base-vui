# Button parity

Source: https://base-ui.com/react/components/button (API reference, fetched 2026-12-18).

| item                            | Base UI       | base-vui                                                        | status          |
| ------------------------------- | ------------- | --------------------------------------------------------------- | --------------- |
| Button part                     | `<button>`    | `Button`                                                        | done            |
| `focusableWhenDisabled`         | `false`       | prop                                                            | done            |
| `nativeButton`                  | `true`        | prop (role=button, tabindex and Enter/Space for other elements) | done            |
| `disabled`                      | -             | prop                                                            | done            |
| `data-disabled`                 | attr          | attr                                                            | done            |
| State `disabled`                | state         | slot prop                                                       | done            |
| `ButtonDataAttributes`          | exported enum | exported `as const` map                                         | implemented now |
| `className` (string / state fn) | prop          | `class` + data attributes / slot state                          | done            |
| `style` (object / state fn)     | prop          | `style` attr (merged)                                           | done            |
| `render` prop                   | prop          | `as` / `asChild`                                                | done            |
| `ref`                           | React ref     | template ref (element forwarded via `Primitive`)                | done            |

Summary: 10 done, 1 implemented now, 0 N/A.
