```ts import
import { Menu, Menubar } from 'base-vui-core'
```

```vue anatomy
<template>
  <Menubar>
    <Menu.Root>
      <Menu.Trigger />
      <Menu.Portal>
        <Menu.Positioner>
          <Menu.Popup>
            <Menu.Item />
            <Menu.Separator />
            <Menu.SubmenuRoot>
              <Menu.SubmenuTrigger />
              <Menu.Portal>...</Menu.Portal>
            </Menu.SubmenuRoot>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
    <Menu.Root>...</Menu.Root>
  </Menubar>
</template>
```

```css styling
.menubar[data-orientation='vertical'] {
  flex-direction: column;
}

.menubar-trigger[data-popup-open] {
  background: var(--color-kumo-tint);
}

.menubar-trigger[data-disabled] {
  opacity: 0.5;
}

/* Skip the transition when moving from one open menu to the next. */
.menubar-popup[data-instant] {
  transition: none;
}
```
