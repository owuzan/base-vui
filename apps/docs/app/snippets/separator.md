```ts import
import { Separator } from 'base-vui-core'
```

```vue anatomy
<template>
  <Separator />
</template>
```

```css styling
.separator {
  flex-shrink: 0;
  background: var(--color-kumo-line);
}

.separator[data-orientation='horizontal'] {
  width: 100%;
  height: 1px;
}

.separator[data-orientation='vertical'] {
  align-self: stretch;
  width: 1px;
}
```

```vue parts
<template>
  <Menu.Popup>
    <Menu.Item>Rename</Menu.Item>
    <Menu.Separator />
    <Menu.Item>Delete</Menu.Item>
  </Menu.Popup>
</template>
```
