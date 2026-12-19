```ts import
import { Toggle } from 'base-vui-core'
```

```vue anatomy
<template>
  <Toggle />
</template>
```

```css styling
.toggle[data-pressed] {
  background: var(--color-kumo-fill);
  color: var(--text-color-kumo-strong);
}

.toggle[data-disabled] {
  opacity: 0.45;
}
```

```vue slot
<template>
  <Toggle v-slot="{ pressed }" aria-label="Favorite">
    <PhHeart :weight="pressed ? 'fill' : 'regular'" />
  </Toggle>
</template>
```
