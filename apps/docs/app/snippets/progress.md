```ts import
import { Progress } from 'base-vui-core'
```

```vue anatomy
<template>
  <Progress.Root :value="value">
    <Progress.Label />
    <Progress.Value />
    <Progress.Track>
      <Progress.Indicator />
    </Progress.Track>
  </Progress.Root>
</template>
```

```css styling
.progress-track {
  height: 6px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--color-kumo-interact);
}

.progress-indicator {
  background: var(--color-kumo-brand);
  transition: width 400ms;
}

.progress-indicator[data-complete] {
  background: var(--color-kumo-success);
}
```
