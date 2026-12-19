```ts import
import { Button } from 'base-vui-core'
```

```vue anatomy
<template>
  <Button />
</template>
```

```css styling
.button {
  background: var(--color-kumo-base);
  cursor: pointer;
}

.button:focus-visible {
  outline: 2px solid var(--color-kumo-brand);
}

.button[data-disabled] {
  cursor: not-allowed;
  opacity: 0.5;
}
```
