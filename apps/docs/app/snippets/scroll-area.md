```ts import
import { ScrollArea } from 'base-vui-core'
```

```vue anatomy
<template>
  <ScrollArea.Root>
    <ScrollArea.Viewport>
      <ScrollArea.Content />
    </ScrollArea.Viewport>
    <ScrollArea.Scrollbar>
      <ScrollArea.Thumb />
    </ScrollArea.Scrollbar>
    <ScrollArea.Corner />
  </ScrollArea.Root>
</template>
```

```css styling
.scroll-area-viewport {
  height: 100%;
}

.scrollbar {
  opacity: 0;
  transition: opacity 150ms 300ms;
}

.scrollbar[data-hovering],
.scrollbar[data-scrolling] {
  opacity: 1;
  transition-delay: 0ms;
}

.scrollbar[data-orientation='vertical'] {
  width: 10px;
}

.scrollbar-thumb {
  border-radius: 999px;
  background: var(--color-kumo-line);
}
```

```css inherit
.fade-item {
  --scroll-area-overflow-y-start: inherit;
  --scroll-area-overflow-y-end: inherit;
}
```
