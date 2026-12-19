```ts import
import { ContextMenu } from 'base-vui-core'
```

```vue anatomy
<template>
  <ContextMenu.Root>
    <ContextMenu.Trigger />
    <ContextMenu.Portal>
      <ContextMenu.Backdrop />
      <ContextMenu.Positioner>
        <ContextMenu.Popup>
          <ContextMenu.Arrow />
          <ContextMenu.Item />
          <ContextMenu.LinkItem />
          <ContextMenu.Separator />
          <ContextMenu.Group>
            <ContextMenu.GroupLabel />
          </ContextMenu.Group>
          <ContextMenu.RadioGroup>
            <ContextMenu.RadioItem>
              <ContextMenu.RadioItemIndicator />
            </ContextMenu.RadioItem>
          </ContextMenu.RadioGroup>
          <ContextMenu.CheckboxItem>
            <ContextMenu.CheckboxItemIndicator />
          </ContextMenu.CheckboxItem>
          <ContextMenu.SubmenuRoot>
            <ContextMenu.SubmenuTrigger />
            <ContextMenu.Portal>...</ContextMenu.Portal>
          </ContextMenu.SubmenuRoot>
        </ContextMenu.Popup>
      </ContextMenu.Positioner>
    </ContextMenu.Portal>
  </ContextMenu.Root>
</template>
```

```css styling
.context-menu-area {
  user-select: none;
  -webkit-user-select: none;
}

.context-menu-area[data-popup-open] {
  border-color: var(--color-kumo-brand);
}

.context-menu-item[data-highlighted] {
  background: var(--color-kumo-tint);
}

.context-menu-popup {
  max-height: var(--available-height);
  transform-origin: var(--transform-origin);
}

.context-menu-popup[data-starting-style],
.context-menu-popup[data-ending-style] {
  opacity: 0;
  transform: scale(0.96);
}
```
