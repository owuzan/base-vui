```ts import
import { Collapsible } from 'base-vui-core'
```

```vue anatomy
<template>
  <Collapsible.Root>
    <Collapsible.Trigger />
    <Collapsible.Panel />
  </Collapsible.Root>
</template>
```

```css styling
.collapsible-trigger[data-panel-open] .icon {
  rotate: 90deg;
}

.collapsible-panel {
  height: var(--collapsible-panel-height);
  overflow: hidden;
  transition: height 200ms ease-out;
}

.collapsible-panel[data-starting-style],
.collapsible-panel[data-ending-style] {
  height: 0;
}
```

```vue state
<template>
  <Collapsible.Root v-slot="{ open }">
    <Collapsible.Trigger>{{ open ? 'Hide' : 'Show' }} details</Collapsible.Trigger>
    <Collapsible.Panel>...</Collapsible.Panel>
  </Collapsible.Root>
</template>
```
