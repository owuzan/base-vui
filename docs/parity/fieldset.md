# Fieldset parity

Source: https://base-ui.com/react/components/fieldset (API reference, fetched 2026-12-18).

| Item                                               | Base UI                                                   | vue-base                                              | Status          |
| -------------------------------------------------- | --------------------------------------------------------- | ----------------------------------------------------- | --------------- |
| Root part                                          | `<fieldset>`                                              | `Fieldset.Root` (`fieldset`)                          | done            |
| Root `disabled`                                    | `boolean`, default `false`, inherited by nested fieldsets | same; disables nested fields                          | done            |
| Root `disabled` attribute reflects inherited state | `disabled = parent \|\| prop` on the element              | same                                                  | implemented now |
| Root `aria-labelledby` -> Legend                   | yes                                                       | yes                                                   | done            |
| Root data attributes                               | `data-disabled` (state mapping)                           | `data-disabled`                                       | done            |
| Root.State / `FieldsetRootState`                   | `{ disabled }`                                            | `FieldsetState`, alias `FieldsetRootState`            | implemented now |
| Legend part                                        | `<div>`                                                   | `Fieldset.Legend` (`div`)                             | done            |
| Legend data attributes                             | `data-disabled`                                           | same                                                  | done            |
| Legend.State / `FieldsetLegendState`               | `{ disabled }`                                            | alias exported                                        | implemented now |
| `FieldsetLegendDataAttributes`                     | enum                                                      | exported const map                                    | implemented now |
| Props types                                        | `FieldsetRootProps`, `FieldsetLegendProps`                | exported                                              | done            |
| Root: `className` (string or state fn)             | prop                                                      | `class` attr; state via data attributes / scoped slot | done (mapped)   |
| Root: `style` (object or state fn)                 | prop                                                      | `style` attr; state via scoped slot                   | done (mapped)   |
| Root: `render` (element or fn)                     | prop                                                      | `as` / `asChild`                                      | done (mapped)   |
| Root: ref forwarding                               | `ref` to DOM element                                      | template ref on the component / `asChild`             | done (mapped)   |
| Legend: `className` (string or state fn)           | prop                                                      | `class` attr; state via data attributes / scoped slot | done (mapped)   |
| Legend: `style` (object or state fn)               | prop                                                      | `style` attr; state via scoped slot                   | done (mapped)   |
| Legend: `render` (element or fn)                   | prop                                                      | `as` / `asChild`                                      | done (mapped)   |
| Legend: ref forwarding                             | `ref` to DOM element                                      | template ref on the component / `asChild`             | done (mapped)   |

Summary: 15 done, 4 implemented now, 0 N/A.
