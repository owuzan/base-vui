```ts import
import { PreviewCard } from 'base-vui-core'
```

```vue anatomy
<template>
  <PreviewCard.Root>
    <PreviewCard.Trigger />
    <PreviewCard.Portal>
      <PreviewCard.Backdrop />
      <PreviewCard.Positioner>
        <PreviewCard.Popup>
          <PreviewCard.Arrow />
          <PreviewCard.Viewport />
        </PreviewCard.Popup>
      </PreviewCard.Positioner>
    </PreviewCard.Portal>
  </PreviewCard.Root>
</template>
```

```css styling
.preview-card-popup {
  max-width: var(--available-width);
  transform-origin: var(--transform-origin);
  transition:
    opacity 150ms,
    transform 150ms;
}

.preview-card-popup[data-starting-style],
.preview-card-popup[data-ending-style] {
  opacity: 0;
  transform: scale(0.96);
}

/* Opened by keyboard focus or closed with Escape: skip the animation. */
.preview-card-popup[data-instant] {
  transition: none;
}

.preview-card-link[data-popup-open] {
  text-decoration-color: currentColor;
}
```
