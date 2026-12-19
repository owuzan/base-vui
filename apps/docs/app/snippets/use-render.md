```ts import
import { mergeProps, useRender } from 'base-vui-core'
import type { UseRenderComponentProps } from 'base-vui-core'
```

```ts anatomy
import { mergeProps, useRender, type UseRenderComponentProps } from 'base-vui-core'
import { defineComponent, type PropType } from 'vue'

export const Badge = defineComponent({
  inheritAttrs: false,
  props: {
    render: [Object, Function] as PropType<UseRenderComponentProps['render']>,
  },
  setup(props, { attrs, slots }) {
    return useRender(() => ({
      defaultTagName: 'span',
      render: props.render,
      slots,
      props: mergeProps({ class: 'badge' }, attrs),
    }))
  },
})
```

```css styling
.counter[data-odd] {
  color: var(--color-odd);
}

.counter[data-count='10'] {
  font-weight: 600;
}
```

```ts state-mapping
useRender(() => ({
  state: { status: status.value },
  stateAttributesMapping: {
    status: (value) => (value === 'busy' ? { 'data-busy': '' } : null),
  },
  props: attrs,
}))
```

```ts types
import type { UseRenderComponentProps } from 'base-vui-core'

interface CounterState {
  count: number
  odd: boolean
}

export interface CounterProps extends UseRenderComponentProps<CounterState> {
  step?: number
}
```
