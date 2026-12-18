# Accordion parity

Source: https://base-ui.com/react/components/accordion (API reference, fetched 2026-12-18).

| item                                                                                                  | Base UI                           | vue-base                                                  | status          |
| ----------------------------------------------------------------------------------------------------- | --------------------------------- | --------------------------------------------------------- | --------------- |
| Root part                                                                                             | `<div>`                           | `Accordion.Root` renders `div`                            | done            |
| Root `value` / `defaultValue`                                                                         | `Value[]`                         | `modelValue` (`v-model`) / `defaultValue`                 | done            |
| Root `onValueChange(value, details)`                                                                  | callback                          | `valueChange` emit + `update:modelValue`                  | done            |
| Root `hiddenUntilFound`                                                                               | `false`                           | prop (panels inherit)                                     | done            |
| Root `keepMounted`                                                                                    | `false`                           | prop (panels inherit)                                     | done            |
| Root `multiple`                                                                                       | `false`                           | prop                                                      | done            |
| Root `disabled`                                                                                       | `false`                           | prop                                                      | done            |
| Root `orientation` (deprecated)                                                                       | `vertical`, no focus effect       | prop, only sets `data-orientation`; roving focus removed  | implemented now |
| Root `loopFocus` (deprecated)                                                                         | no focus effect                   | accepted, no effect                                       | implemented now |
| Root `data-orientation`, `data-disabled`                                                              | attrs                             | attrs                                                     | done            |
| Root.State `value`, `disabled`, `orientation`                                                         | state                             | default slot props                                        | done            |
| Root/Item change details: `reason`, `event`                                                           | `'trigger-press' \| 'none'`       | emit 2nd argument                                         | done            |
| Root/Item change details: `cancel()` / `isCanceled`                                                   | cancels the state change          | honored (state not updated)                               | implemented now |
| Root/Item change details: `allowPropagation()` / `isPropagationAllowed`                               | present                           | present (`createChangeDetails`)                           | implemented now |
| Root/Item change details: `trigger`                                                                   | element that triggered the change | set from the event target element                         | implemented now |
| Item part                                                                                             | `<div>`                           | `Accordion.Item`                                          | done            |
| Item `value`                                                                                          | auto id when omitted              | auto id when omitted                                      | done            |
| Item `onOpenChange(open, details)`                                                                    | callback, runs before root        | `openChange` emit, same details object, cancel skips root | implemented now |
| Item `disabled`                                                                                       | `false`                           | prop                                                      | done            |
| Item `data-open`, `data-disabled`, `data-index`                                                       | attrs                             | attrs                                                     | done            |
| Item/Header/Trigger State `hidden`, `value`, `orientation`                                            | state fields                      | added to slot props                                       | implemented now |
| Item/Header/Trigger State `open`, `disabled`, `index`                                                 | state fields                      | slot props                                                | done            |
| Header part                                                                                           | `<h3>`                            | `Accordion.Header` renders `h3`                           | done            |
| Header `data-open`, `data-disabled`, `data-index`                                                     | attrs                             | attrs                                                     | done            |
| Trigger part                                                                                          | `<button>`                        | `Accordion.Trigger` renders `button`                      | done            |
| Trigger `nativeButton`                                                                                | `true`                            | prop                                                      | done            |
| Trigger `data-panel-open`, `data-disabled`, `data-index`                                              | attrs                             | attrs                                                     | done            |
| Panel part                                                                                            | `<div>`                           | `Accordion.Panel`                                         | done            |
| Panel `hiddenUntilFound`, `keepMounted`                                                               | `false`                           | props (override root)                                     | done            |
| Panel `data-open`, `data-orientation`, `data-disabled`, `data-index`                                  | attrs                             | attrs                                                     | done            |
| Panel `data-starting-style`, `data-ending-style`                                                      | attrs                             | attrs                                                     | done            |
| Panel `--accordion-panel-height`, `--accordion-panel-width`                                           | CSS vars                          | CSS vars                                                  | done            |
| Panel.State `transitionStatus`                                                                        | state                             | slot prop                                                 | done            |
| ARIA: trigger `aria-expanded`/`aria-controls`, panel `role=region` + `aria-labelledby`                | APG                               | same                                                      | done            |
| Keyboard: Enter/Space toggle; Tab moves between triggers                                              | APG (roving focus removed)        | same; arrow/Home/End no longer move focus                 | implemented now |
| Find-in-page `beforematch` opens item (reason `none`)                                                 | behavior                          | same                                                      | done            |
| `Accordion*DataAttributes`, `AccordionPanelCssVariables`                                              | exported enums                    | exported `as const` maps                                  | implemented now |
| Types `AccordionRoot/ItemChangeEventDetails/Reason`, `AccordionTrigger/HeaderState`, `AccordionValue` | types                             | exported aliases                                          | implemented now |
| `className` (string / state fn)                                                                       | prop                              | `class` + data attributes / slot state                    | done            |
| `style` (object / state fn)                                                                           | prop                              | `style` attr (merged)                                     | done            |
| `render` prop                                                                                         | prop                              | `as` / `asChild`                                          | done            |
| `ref`                                                                                                 | React ref                         | template ref (element forwarded via `Primitive`)          | done            |

Summary: 32 done, 10 implemented now, 0 N/A.
