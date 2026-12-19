```ts import
import { Radio, RadioGroup } from 'base-vui-core'
```

```vue anatomy
<template>
  <RadioGroup>
    <Radio.Root>
      <Radio.Indicator />
    </Radio.Root>
  </RadioGroup>
</template>
```

```css styling
.radio[data-checked] {
  background: var(--color-kumo-brand);
}

.radio:focus-visible {
  box-shadow: 0 0 0 2px var(--color-kumo-brand);
}

.radio-indicator[data-starting-style],
.radio-indicator[data-ending-style] {
  transform: scale(0);
}
```
