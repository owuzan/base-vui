```ts import
import { Menu } from 'base-vui-core'
```

```vue anatomy
<template>
  <Menu.Root>
    <Menu.Trigger />
    <Menu.Portal>
      <Menu.Backdrop />
      <Menu.Positioner>
        <Menu.Popup>
          <Menu.Arrow />
          <Menu.Viewport>
            <Menu.Item />
            <Menu.LinkItem />
            <Menu.Separator />
            <Menu.Group>
              <Menu.GroupLabel />
            </Menu.Group>
            <Menu.RadioGroup>
              <Menu.RadioItem>
                <Menu.RadioItemIndicator />
              </Menu.RadioItem>
            </Menu.RadioGroup>
            <Menu.CheckboxItem>
              <Menu.CheckboxItemIndicator />
            </Menu.CheckboxItem>
            <Menu.SubmenuRoot>
              <Menu.SubmenuTrigger />
              <Menu.Portal>...</Menu.Portal>
            </Menu.SubmenuRoot>
          </Menu.Viewport>
        </Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  </Menu.Root>
</template>
```

```vue filtering
<template>
  <Menu.FilterProvider>
    <Menu.Root>
      <Menu.Trigger />
      <Menu.Portal>
        <Menu.Positioner>
          <Menu.Popup>
            <Menu.Input />
            <Menu.Clear />
            <Menu.List>
              <Menu.Item />
            </Menu.List>
            <Menu.Empty />
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  </Menu.FilterProvider>
</template>
```

```css styling
.menu-item[data-highlighted] {
  background: var(--color-kumo-tint);
}

.menu-trigger[data-popup-open] {
  background: var(--color-kumo-tint);
}

.menu-popup {
  max-height: var(--available-height);
  transform-origin: var(--transform-origin);
}

.menu-popup[data-starting-style],
.menu-popup[data-ending-style] {
  opacity: 0;
  transform: scale(0.96);
}
```
