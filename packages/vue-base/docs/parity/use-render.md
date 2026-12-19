# useRender parity

Source: https://base-ui.com/react/utils/use-render (fetched 2026-12-18).

`useRender(params)` (`src/internal/primitive/useRender.ts`, exported from `base-vui-core`) returns a render function to return from `setup`. Pass `params` as a getter so props, state and attrs are read reactively on every render:

```ts
const Counter = defineComponent({
  inheritAttrs: false,
  props: { render: [Object, Function] as PropType<UseRenderRenderProp<{ odd: boolean }>> },
  setup(props, { attrs, slots }) {
    const count = ref(0)
    return useRender(() => ({
      defaultTagName: 'button',
      render: props.render,
      state: { odd: count.value % 2 === 1 },
      slots,
      props: mergeProps({ type: 'button', onClick: () => count.value++ }, attrs),
    }))
  },
})
```

| item                       | Base UI                                                         | base-vui                                                                                                                                        | status          |
| -------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| `defaultTagName`           | default `'div'`                                                 | same                                                                                                                                            | implemented now |
| `render` element           | `React.cloneElement` with merged props                          | VNode: props merged with `mergeProps` (element props win), keeps its children or uses the default slot                                          | implemented now |
| `render` function          | `(props, state) => element`, no merging                         | `(props, state, children) => VNode`; `children` is the default slot content                                                                     | implemented now |
| `as` / `asChild`           | -                                                               | Vue counterpart of `render`, through `Primitive`; take precedence over `render`                                                                 | implemented now |
| `props`                    | spread on the element                                           | same (merge with `mergeProps(ownProps, attrs)`)                                                                                                 | implemented now |
| `state`                    | to `data-*` attributes and `render` 2nd arg                     | same, plus default scoped slot props                                                                                                            | implemented now |
| State to data attributes   | `true` -> `""`, truthy -> string, falsy omitted, key lowercased | same (`getStateAttributesProps`)                                                                                                                | implemented now |
| `stateAttributesMapping`   | per-key mapping                                                 | same (`StateAttributesMapping<State>`)                                                                                                          | implemented now |
| `ref` (single or array)    | merged with `props.ref`                                         | Vue `Ref` or function refs, merged with `props.ref` and the render element's ref; receive the DOM element (also through components / `asChild`) | implemented now |
| `enabled: false`           | returns `null`                                                  | renders nothing                                                                                                                                 | implemented now |
| `useRender.ComponentProps` | type                                                            | `UseRenderComponentProps<State>` (`as`, `asChild`, `render`)                                                                                    | implemented now |
| `useRender.Parameters`     | type                                                            | `UseRenderParameters<State>`                                                                                                                    | implemented now |
| `useRender.RenderProp`     | type                                                            | `UseRenderRenderProp<State>`                                                                                                                    | implemented now |
| `useRender.ElementProps`   | typed per element                                               | `Record<string, unknown>` (Vue attrs are untyped)                                                                                               | N/A             |
| Return value               | `ReactElement \| null`                                          | render function `() => VNode \| null`                                                                                                           | implemented now |
| `forwardRef` (React 17/18) | needed for refs                                                 | not needed: a template ref on the component resolves to `$el`                                                                                   | N/A             |

Summary: 14 implemented now, 2 N/A.
