```ts import
import { PasswordField } from 'base-vui-core'
```

```vue anatomy
<template>
  <PasswordField.Root>
    <PasswordField.Group>
      <PasswordField.Input />
      <PasswordField.Toggle>
        <PasswordField.ToggleIndicator />
      </PasswordField.Toggle>
    </PasswordField.Group>
  </PasswordField.Root>
</template>
```

```css styling
.password-field-group:focus-within {
  box-shadow: 0 0 0 2px var(--color-kumo-focus);
}

.password-field-indicator[data-starting-style],
.password-field-indicator[data-ending-style] {
  opacity: 0;
  scale: 0.6;
}
```
