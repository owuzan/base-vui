```ts import
import { Input } from 'base-vui-core'
```

```vue anatomy
<template>
  <Input />
</template>
```

```css styling
.input[data-focused] {
  box-shadow: 0 0 0 2px var(--color-kumo-brand);
}

.input[data-invalid] {
  box-shadow: 0 0 0 1px var(--color-kumo-danger);
}

.input[data-disabled] {
  opacity: 0.5;
  cursor: not-allowed;
}
```
