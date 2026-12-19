```ts import
import { NavigationMenu } from 'base-vui-core'
```

```vue anatomy
<template>
  <NavigationMenu.Root>
    <NavigationMenu.List>
      <NavigationMenu.Item>
        <NavigationMenu.Trigger>
          <NavigationMenu.Icon />
        </NavigationMenu.Trigger>
        <NavigationMenu.Content>
          <NavigationMenu.Link />
        </NavigationMenu.Content>
      </NavigationMenu.Item>
    </NavigationMenu.List>

    <NavigationMenu.Portal>
      <NavigationMenu.Backdrop />
      <NavigationMenu.Positioner>
        <NavigationMenu.Popup>
          <NavigationMenu.Arrow />
          <NavigationMenu.Viewport />
        </NavigationMenu.Popup>
      </NavigationMenu.Positioner>
    </NavigationMenu.Portal>
  </NavigationMenu.Root>
</template>
```

```css styling
.navigation-menu-popup {
  width: var(--popup-width);
  height: var(--popup-height);
  transition-property: opacity, transform, width, height;
}

.navigation-menu-positioner[data-instant] {
  transition: none;
}

.navigation-menu-content[data-starting-style][data-activation-direction='right'] {
  transform: translateX(40%);
}

.navigation-menu-content[data-ending-style] {
  position: absolute;
}
```
