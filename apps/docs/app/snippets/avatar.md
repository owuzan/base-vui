```ts import
import { Avatar } from 'base-vui-core'
```

```vue anatomy
<template>
  <Avatar.Root>
    <Avatar.Image />
    <Avatar.Fallback />
  </Avatar.Root>
</template>
```

```css styling
.avatar {
  position: relative;
  width: 40px;
  height: 40px;
  overflow: hidden;
  border-radius: 999px;
}

.avatar-image {
  position: absolute;
  inset: 0;
  object-fit: cover;
  transition: opacity 150ms;
}

.avatar-image[data-starting-style] {
  opacity: 0;
}
```
