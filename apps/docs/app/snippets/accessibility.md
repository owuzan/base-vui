```vue direction
<template>
  <DirectionProvider direction="rtl">
    <div dir="rtl">
      <Tabs.Root default-value="overview">...</Tabs.Root>
    </div>
  </DirectionProvider>
</template>
```

```vue dialog
<script setup lang="ts">
import { Dialog } from 'base-vui-core'
import { useTemplateRef } from 'vue'

const nameInput = useTemplateRef<HTMLInputElement>('name-input')
</script>

<template>
  <Dialog.Root>
    <Dialog.Trigger>Rename project</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop />
      <Dialog.Popup :initial-focus="() => nameInput">
        <Dialog.Title>Rename project</Dialog.Title>
        <Dialog.Description>The new name is visible to everyone on the team.</Dialog.Description>
        <input ref="name-input" aria-label="Project name" />
        <Dialog.Close>Save</Dialog.Close>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
</template>
```

```vue field
<template>
  <Field.Root>
    <Field.Label>Email</Field.Label>
    <Field.Control type="email" required />
    <Field.Description>We only use it to send receipts.</Field.Description>
    <Field.Error match="valueMissing">Enter an email address.</Field.Error>
    <Field.Error match="typeMismatch">Enter a valid email address.</Field.Error>
  </Field.Root>
</template>
```

```vue icon-button
<template>
  <Dialog.Close aria-label="Close">
    <PhX aria-hidden="true" />
  </Dialog.Close>
</template>
```

```css focus
.menu-item[data-highlighted] {
  background: var(--highlight);
}

.button:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .popup {
    transition: none;
  }
}
```
