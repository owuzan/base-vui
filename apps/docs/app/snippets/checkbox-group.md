```ts import
import { Checkbox, CheckboxGroup } from 'base-vui-core'
```

```vue anatomy
<template>
  <CheckboxGroup>
    <Checkbox.Root parent>
      <Checkbox.Indicator />
    </Checkbox.Root>
    <Checkbox.Root value="fuji">
      <Checkbox.Indicator />
    </Checkbox.Root>
  </CheckboxGroup>
</template>
```

```vue labeling
<template>
  <div id="protocols-label">Allowed network protocols</div>
  <CheckboxGroup aria-labelledby="protocols-label">
    <label>
      <Checkbox.Root value="http" />
      HTTP
    </label>
  </CheckboxGroup>
</template>
```

```css styling
.checkbox[data-checked],
.checkbox[data-indeterminate] {
  background: var(--color-kumo-brand);
}

.checkbox-group[data-disabled] {
  opacity: 0.6;
}

.indicator[data-starting-style],
.indicator[data-ending-style] {
  opacity: 0;
}
```
