```ts import
import { Checkbox } from 'base-vui-core'
```

```vue anatomy
<template>
  <Checkbox.Root>
    <Checkbox.Indicator />
  </Checkbox.Root>
</template>
```

```css styling
.checkbox[data-checked],
.checkbox[data-indeterminate] {
  background: var(--color-kumo-brand);
}

.checkbox:focus-visible {
  outline: 2px solid var(--color-kumo-brand);
}

.checkbox-indicator[data-starting-style],
.checkbox-indicator[data-ending-style] {
  opacity: 0;
  scale: 0.6;
}
```
