```ts import
import { Toggle, ToggleGroup } from 'base-vui-core'
```

```vue anatomy
<template>
  <ToggleGroup>
    <Toggle />
  </ToggleGroup>
</template>
```

```css styling
.toggle-group[data-orientation='vertical'] {
  flex-direction: column;
}

.toggle-group-item[data-pressed] {
  background: var(--color-kumo-base);
  color: var(--text-color-kumo-strong);
}

.toggle-group-item[data-disabled] {
  opacity: 0.45;
}
```
