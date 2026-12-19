# Separator parity

Source: https://base-ui.com/react/components/separator (API reference, fetched 2026-12-18).

| item                            | Base UI                  | base-vui                                         | status          |
| ------------------------------- | ------------------------ | ------------------------------------------------ | --------------- |
| Separator part                  | `<div>` `role=separator` | `Separator` (`aria-orientation`)                 | done            |
| `orientation`                   | `horizontal`             | prop                                             | done            |
| `data-orientation`              | attr                     | attr                                             | done            |
| State `orientation`             | state                    | slot prop                                        | done            |
| `SeparatorDataAttributes`       | exported enum            | exported `as const` map                          | implemented now |
| `className` (string / state fn) | prop                     | `class` + data attributes / slot state           | done            |
| `style` (object / state fn)     | prop                     | `style` attr (merged)                            | done            |
| `render` prop                   | prop                     | `as` / `asChild`                                 | done            |
| `ref`                           | React ref                | template ref (element forwarded via `Primitive`) | done            |

Summary: 8 done, 1 implemented now, 0 N/A.
