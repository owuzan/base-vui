```ts import
import { Tooltip } from 'base-vui-core'
```

```vue anatomy
<template>
  <Tooltip.Provider>
    <Tooltip.Root>
      <Tooltip.Trigger />
      <Tooltip.Portal>
        <Tooltip.Positioner>
          <Tooltip.Popup>
            <Tooltip.Arrow />
            <Tooltip.Viewport />
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  </Tooltip.Provider>
</template>
```

```css styling
.tooltip-popup {
  transform-origin: var(--transform-origin);
  transition:
    opacity 150ms,
    transform 150ms;
}

.tooltip-popup[data-starting-style],
.tooltip-popup[data-ending-style] {
  opacity: 0;
  transform: scale(0.94);
}

.tooltip-popup[data-instant] {
  transition-duration: 0ms;
}

.tooltip-arrow[data-side='top'] {
  bottom: -4px;
}
```
