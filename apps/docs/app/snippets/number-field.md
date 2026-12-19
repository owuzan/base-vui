```ts import
import { NumberField } from 'base-vui-core'
```

```vue anatomy
<template>
  <NumberField.Root>
    <NumberField.ScrubArea>
      <NumberField.ScrubAreaCursor />
    </NumberField.ScrubArea>
    <NumberField.Group>
      <NumberField.Decrement />
      <NumberField.Input />
      <NumberField.Increment />
    </NumberField.Group>
  </NumberField.Root>
</template>
```

```css styling
.number-field-group:focus-within {
  box-shadow: 0 0 0 2px var(--color-kumo-brand);
}

.number-field-group[data-invalid] {
  box-shadow: 0 0 0 1px var(--color-kumo-danger);
}

.number-field-button[data-disabled] {
  opacity: 0.5;
}

.number-field-scrub-area {
  cursor: ew-resize;
}
```
