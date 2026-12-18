```sh pnpm
pnpm add @owuzan/vue-base
```

```sh npm
npm install @owuzan/vue-base
```

```ts import
import { Dialog, Select, Toast } from '@owuzan/vue-base'
```

```vue first
<script setup lang="ts">
import { Dialog } from '@owuzan/vue-base'
</script>

<template>
  <Dialog.Root>
    <Dialog.Trigger class="button">Open</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop class="backdrop" />
      <Dialog.Popup class="popup">
        <Dialog.Title>Hello</Dialog.Title>
        <Dialog.Close>Close</Dialog.Close>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
</template>
```

```css style
.popup {
  transition:
    opacity 150ms,
    scale 150ms;
}

.popup[data-starting-style],
.popup[data-ending-style] {
  opacity: 0;
  scale: 0.95;
}
```
