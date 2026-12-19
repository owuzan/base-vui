```ts import
import { Switch } from 'base-vui-core'
```

```vue anatomy
<template>
  <Switch.Root>
    <Switch.Thumb />
  </Switch.Root>
</template>
```

```css styling
.switch {
  width: 32px;
  height: 20px;
  padding: 2px;
  border-radius: 999px;
  background: var(--color-kumo-interact);
}

.switch[data-checked] {
  background: var(--color-kumo-brand);
}

.switch-thumb {
  width: 16px;
  height: 16px;
  border-radius: 999px;
  background: #fff;
  transition: translate 150ms;
}

.switch-thumb[data-checked] {
  translate: 12px 0;
}
```
