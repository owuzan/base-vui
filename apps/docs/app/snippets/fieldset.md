```ts import
import { Fieldset } from 'base-vui-core'
```

```vue anatomy
<template>
  <Fieldset.Root>
    <Fieldset.Legend />
  </Fieldset.Root>
</template>
```

```css styling
.fieldset-root {
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

.fieldset-legend[data-disabled] {
  color: var(--text-color-kumo-inactive);
}

.fieldset-root[data-disabled] .input {
  opacity: 0.5;
}
```
