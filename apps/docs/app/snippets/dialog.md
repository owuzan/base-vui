```ts import
import { Dialog } from 'base-vui-core'
```

```vue anatomy
<template>
  <Dialog.Root>
    <Dialog.Trigger />
    <Dialog.Portal>
      <Dialog.Backdrop />
      <Dialog.Viewport>
        <Dialog.Popup>
          <Dialog.Title />
          <Dialog.Description />
          <Dialog.Close />
        </Dialog.Popup>
      </Dialog.Viewport>
    </Dialog.Portal>
  </Dialog.Root>
</template>
```

```css styling
.dialog-popup {
  transition:
    opacity 150ms,
    scale 150ms;
}

.dialog-popup[data-starting-style],
.dialog-popup[data-ending-style] {
  opacity: 0;
  scale: 0.9;
}

/* A dialog with another dialog open on top of it. */
.dialog-popup[data-nested-dialog-open] {
  scale: calc(1 - 0.04 * var(--nested-dialogs));
}
```
