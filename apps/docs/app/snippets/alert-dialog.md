```ts import
import { AlertDialog } from 'base-vui-core'
```

```vue anatomy
<template>
  <AlertDialog.Root>
    <AlertDialog.Trigger />
    <AlertDialog.Portal>
      <AlertDialog.Backdrop />
      <AlertDialog.Viewport>
        <AlertDialog.Popup>
          <AlertDialog.Title />
          <AlertDialog.Description />
          <AlertDialog.Close />
        </AlertDialog.Popup>
      </AlertDialog.Viewport>
    </AlertDialog.Portal>
  </AlertDialog.Root>
</template>
```

```css styling
.alert-dialog-popup {
  transition:
    opacity 150ms,
    scale 150ms;
}

.alert-dialog-popup[data-starting-style],
.alert-dialog-popup[data-ending-style] {
  opacity: 0;
  scale: 0.9;
}

/* A dialog with an alert dialog open on top of it. */
.dialog-popup[data-nested-dialog-open] {
  scale: 0.96;
}
```
