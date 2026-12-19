# mergeProps parity

Source: https://base-ui.com/react/utils/merge-props (fetched 2026-12-18).

Public `mergeProps` (exported from `base-vui-core`) is `mergeBaseUIProps` in `src/utils/mergeProps.ts`. Components keep using the internal `mergeProps` from `src/utils` (Vue order: handlers run left to right, `undefined` never overrides).

| item                                          | Base UI                                       | base-vui                                                                                      | status          |
| --------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------- | --------------- |
| Plain props: rightmost wins                   | `Object.assign` semantics                     | same, `undefined` also overrides                                                              | implemented now |
| `ref`                                         | rightmost kept, not merged                    | same                                                                                          | implemented now |
| `className`                                   | concatenated right to left (`'b a'`)          | `class` and `className` both merge into `class`, right to left                                | implemented now |
| `class` values                                | string                                        | any Vue class value (string, array, object), normalized                                       | implemented now |
| `style`                                       | objects merged, rightmost keys win            | same; Vue string styles are normalized to objects                                             | implemented now |
| Event handlers                                | chained, rightmost first                      | same; Vue handler arrays are supported                                                        | implemented now |
| `event.preventBaseUIHandler()`                | skips handlers to the left, no preventDefault | same for DOM `Event`s; sets `event.baseUIHandlerPrevented`                                    | implemented now |
| Non-event handler arguments                   | all handlers run                              | same                                                                                          | implemented now |
| Function arguments                            | receive merged props so far, replace them     | same (first function receives `{}`)                                                           | implemented now |
| Up to 5 arguments                             | fixed arity                                   | variadic                                                                                      | implemented now |
| `mergePropsN(array)`                          | export                                        | `mergePropsN`                                                                                 | implemented now |
| `makeEventPreventable(event)`                 | export                                        | `makeEventPreventable` (idempotent)                                                           | implemented now |
| `mergeClassNames(ours, theirs)`               | export                                        | `mergeClassNames`                                                                             | implemented now |
| `BaseUIEvent` type                            | type                                          | `BaseUIEvent<E extends Event>`                                                                | implemented now |
| `mergeProps<'button'>` element generic        | typed per element                             | untyped `Record<string, unknown>` (Vue attrs are untyped)                                     | N/A             |
| `preventBaseUIHandler` on built-in components | user handler runs first, can block internal   | component listeners run after internal handlers (Vue order); use it in `useRender` components | N/A             |

Summary: 14 implemented now, 2 N/A.
