```ts import
import { Drawer } from 'base-vui-core'
```

```vue anatomy
<template>
  <Drawer.Provider>
    <Drawer.IndentBackground />
    <Drawer.Indent>
      <Drawer.Root>
        <Drawer.Trigger />
        <Drawer.SwipeArea />
        <Drawer.Portal>
          <Drawer.Backdrop />
          <Drawer.Viewport>
            <Drawer.Popup>
              <Drawer.Content>
                <Drawer.Title />
                <Drawer.Description />
                <Drawer.Close />
              </Drawer.Content>
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.Root>
    </Drawer.Indent>
  </Drawer.Provider>
</template>
```

```css styling
.drawer-popup {
  transform: translateY(calc(var(--drawer-snap-point-offset) + var(--drawer-swipe-movement-y)));
  transition: transform calc(var(--drawer-swipe-strength) * 400ms);
}

.drawer-popup[data-swiping] {
  transition-duration: 0ms;
}

.drawer-popup[data-starting-style],
.drawer-popup[data-ending-style] {
  transform: translateY(100%);
}

.drawer-backdrop {
  opacity: calc(0.6 * (1 - var(--drawer-swipe-progress)));
}
```
