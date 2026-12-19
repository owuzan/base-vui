```ts import
import { Tabs } from 'base-vui-core'
```

```vue anatomy
<template>
  <Tabs.Root>
    <Tabs.List>
      <Tabs.Tab />
      <Tabs.Indicator />
    </Tabs.List>
    <Tabs.Panel />
  </Tabs.Root>
</template>
```

```css styling
.tab[data-active] {
  color: var(--text-color-kumo-default);
}

.tabs-indicator {
  position: absolute;
  left: var(--active-tab-left);
  bottom: 0;
  width: var(--active-tab-width);
  height: 2px;
  transition:
    left 200ms,
    width 200ms;
}

.tabs-panel[data-hidden] {
  display: none;
}
```
