```ts import
import { Combobox } from 'base-vui-core'
```

```vue anatomy
<template>
  <Combobox.Root>
    <Combobox.Label />
    <Combobox.InputGroup>
      <Combobox.Input />
      <Combobox.Trigger />
      <Combobox.Icon />
      <Combobox.Clear />
      <Combobox.Value />
      <Combobox.Chips>
        <Combobox.Chip>
          <Combobox.ChipRemove />
        </Combobox.Chip>
      </Combobox.Chips>
    </Combobox.InputGroup>
    <Combobox.Portal>
      <Combobox.Backdrop />
      <Combobox.Positioner>
        <Combobox.Popup>
          <Combobox.Arrow />
          <Combobox.Status />
          <Combobox.Empty />
          <Combobox.List>
            <Combobox.Row>
              <Combobox.Item>
                <Combobox.ItemIndicator />
              </Combobox.Item>
            </Combobox.Row>
            <Combobox.Separator />
            <Combobox.Group>
              <Combobox.GroupLabel />
              <Combobox.Collection />
            </Combobox.Group>
          </Combobox.List>
        </Combobox.Popup>
      </Combobox.Positioner>
    </Combobox.Portal>
  </Combobox.Root>
</template>
```

```vue items
<script setup lang="ts">
const fruits = ['Apple', 'Banana', 'Cherry']
</script>

<template>
  <Combobox.Root :items="fruits">
    <Combobox.Input aria-label="Fruit" />
    <Combobox.Portal>
      <Combobox.Positioner>
        <Combobox.Popup>
          <Combobox.Empty>No fruits found.</Combobox.Empty>
          <Combobox.List v-slot="{ item }">
            <Combobox.Item :value="item">{{ item }}</Combobox.Item>
          </Combobox.List>
        </Combobox.Popup>
      </Combobox.Positioner>
    </Combobox.Portal>
  </Combobox.Root>
</template>
```

```css styling
.combobox-input-group:focus-within {
  box-shadow: 0 0 0 2px var(--color-kumo-focus);
}

.combobox-popup {
  width: var(--anchor-width);
  max-height: var(--available-height);
  transform-origin: var(--transform-origin);
}

.combobox-item[data-highlighted] {
  background: var(--color-kumo-tint);
}

.combobox-empty:empty {
  display: none;
}
```
