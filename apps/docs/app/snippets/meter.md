```ts import
import { Meter } from 'base-vui-core'
```

```vue anatomy
<template>
  <Meter.Root>
    <Meter.Label />
    <Meter.Value />
    <Meter.Track>
      <Meter.Indicator />
    </Meter.Track>
  </Meter.Root>
</template>
```

```css styling
.meter-track {
  height: 8px;
  border-radius: 999px;
  overflow: hidden;
  background: var(--color-kumo-fill);
}

.meter-indicator {
  background: var(--color-kumo-brand);
  transition: width 150ms ease-out;
}
```
