```ts import
import { Popover } from 'base-vui-core'
```

```vue anatomy
<template>
  <Popover.Root>
    <Popover.Trigger />
    <Popover.Portal>
      <Popover.Backdrop />
      <Popover.Positioner>
        <Popover.Popup>
          <Popover.Arrow />
          <Popover.Viewport>
            <Popover.Title />
            <Popover.Description />
            <Popover.Close />
          </Popover.Viewport>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>
</template>
```

```css styling
.popover-popup {
  max-width: var(--available-width);
  transform-origin: var(--transform-origin);
  transition:
    opacity 150ms,
    transform 150ms;
}

.popover-popup[data-starting-style],
.popover-popup[data-ending-style] {
  opacity: 0;
  transform: scale(0.96);
}

.popover-arrow[data-side='top'] {
  bottom: -5px;
}

.popover-trigger[data-popup-open] {
  background: var(--color-kumo-tint);
}
```
