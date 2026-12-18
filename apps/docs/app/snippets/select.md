```ts import
import { Select } from '@owuzan/vue-base'
```

```vue anatomy
<template>
  <Select.Root>
    <Select.Label />
    <Select.Trigger>
      <Select.Value />
      <Select.Icon />
    </Select.Trigger>
    <Select.Portal>
      <Select.Backdrop />
      <Select.Positioner>
        <Select.ScrollUpArrow />
        <Select.Popup>
          <Select.Arrow />
          <Select.List>
            <Select.Item>
              <Select.ItemText />
              <Select.ItemIndicator />
            </Select.Item>
            <Select.Separator />
            <Select.Group>
              <Select.GroupLabel />
            </Select.Group>
          </Select.List>
        </Select.Popup>
        <Select.ScrollDownArrow />
      </Select.Positioner>
    </Select.Portal>
  </Select.Root>
</template>
```

```css styling
.select-item[data-highlighted] {
  background: var(--color-kumo-tint);
}

.select-popup {
  min-width: var(--anchor-width);
  max-height: var(--available-height);
  transform-origin: var(--transform-origin);
}

.select-popup[data-starting-style],
.select-popup[data-ending-style] {
  opacity: 0;
  transform: scale(0.96);
}
```
