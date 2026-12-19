```ts import
import { OTPField } from 'base-vui-core'
```

```vue anatomy
<template>
  <OTPField.Root :length="6">
    <OTPField.Input />
    <OTPField.Separator />
  </OTPField.Root>
</template>
```

```vue labels
<template>
  <label for="code">Verification code</label>
  <OTPField.Root id="code" :length="4">
    <OTPField.Input />
    <OTPField.Input aria-label="Character 2 of 4" />
    <OTPField.Input aria-label="Character 3 of 4" />
    <OTPField.Input aria-label="Character 4 of 4" />
  </OTPField.Root>
</template>
```

```css styling
.otp-field-input:focus {
  box-shadow: 0 0 0 2px var(--color-kumo-brand);
}

.otp-field-input[data-filled] {
  background: var(--color-kumo-recessed);
}

.otp-field-input[data-invalid] {
  box-shadow: 0 0 0 1px var(--color-kumo-danger);
}
```
