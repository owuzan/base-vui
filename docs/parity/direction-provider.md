# DirectionProvider parity

Source: https://base-ui.com/react/utils/direction-provider (API reference, fetched 2026-12-18).

| item                     | Base UI                        | vue-base                                          | status          |
| ------------------------ | ------------------------------ | ------------------------------------------------- | --------------- |
| DirectionProvider part   | renders no element             | renders only its slot                             | done            |
| `direction`              | `ltr`                          | prop (reactive)                                   | done            |
| `children`               | React node                     | default slot                                      | done            |
| `useDirection()`         | hook returning `TextDirection` | composable returning `ComputedRef<TextDirection>` | done            |
| `TextDirection`          | `ltr \| rtl`                   | exported                                          | done            |
| `DirectionProviderState` | `{}`                           | exported                                          | implemented now |

Summary: 5 done, 1 implemented now, 0 N/A.
