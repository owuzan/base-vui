```ts import
import { mergeProps, mergePropsN, type BaseUIEvent } from 'base-vui-core'
```

```vue usage
<script setup lang="ts">
import { mergeProps, Toggle, type BaseUIEvent } from 'base-vui-core'
import { defineComponent, h, ref } from 'vue'

const readOnly = ref(false)

const GuardedButton = defineComponent({
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    return () =>
      h(
        'button',
        mergeProps(attrs, {
          onClick(event: BaseUIEvent<MouseEvent>) {
            if (readOnly.value) event.preventBaseUIHandler()
          },
        }),
        slots.default?.(),
      )
  },
})
</script>

<template>
  <Toggle :as="GuardedButton">Bold</Toggle>
</template>
```

```ts rules
mergeProps({ id: 'a', dir: 'ltr' }, { id: 'b' })
// { id: 'b', dir: 'ltr' }

mergeProps({ ref: refA }, { ref: refB })
// only refB is kept

mergeProps({ class: 'a' }, { className: 'b' })
// { class: 'b a' }

mergeProps({ style: { color: 'red', margin: 0 } }, { style: 'color: blue' })
// { style: { color: 'blue', margin: 0 } }

mergeProps({ onClick: a }, { onClick: b })
// b runs, then a
```

```ts function
const merged = mergeProps(
  {
    onClick(event: MouseEvent) {
      // Handler from the previous props
    },
  },
  (props) => ({
    ...props,
    onClick(event: MouseEvent) {
      // Call the previous handler yourself
      if (typeof props.onClick === 'function') props.onClick(event)
      // Your logic here
    },
  }),
)
```

```ts merge-props-n
const merged = mergePropsN([ownProps, fieldProps, groupProps, attrs])
```
