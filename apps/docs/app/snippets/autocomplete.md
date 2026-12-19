```ts import
import { Autocomplete } from 'base-vui-core'
```

```vue anatomy
<template>
  <Autocomplete.Root>
    <Autocomplete.InputGroup>
      <Autocomplete.Input />
      <Autocomplete.Clear />
      <Autocomplete.Trigger>
        <Autocomplete.Icon />
      </Autocomplete.Trigger>
    </Autocomplete.InputGroup>
    <Autocomplete.Portal>
      <Autocomplete.Backdrop />
      <Autocomplete.Positioner>
        <Autocomplete.Popup>
          <Autocomplete.Arrow />
          <Autocomplete.Status />
          <Autocomplete.Empty />
          <Autocomplete.List>
            <Autocomplete.Row>
              <Autocomplete.Item />
            </Autocomplete.Row>
            <Autocomplete.Separator />
            <Autocomplete.Group>
              <Autocomplete.GroupLabel />
              <Autocomplete.Collection />
            </Autocomplete.Group>
          </Autocomplete.List>
        </Autocomplete.Popup>
      </Autocomplete.Positioner>
    </Autocomplete.Portal>
  </Autocomplete.Root>
</template>
```

```vue items
<script setup lang="ts">
import { Autocomplete } from 'base-vui-core'

const tags = [
  { id: 't1', value: 'feature' },
  { id: 't2', value: 'fix' },
]
</script>

<template>
  <Autocomplete.Root :items="tags">
    <Autocomplete.Input aria-label="Tag" />
    <Autocomplete.Portal>
      <Autocomplete.Positioner>
        <Autocomplete.Popup>
          <Autocomplete.List v-slot="{ item }">
            <Autocomplete.Item :value="item">{{ item.value }}</Autocomplete.Item>
          </Autocomplete.List>
        </Autocomplete.Popup>
      </Autocomplete.Positioner>
    </Autocomplete.Portal>
  </Autocomplete.Root>
</template>
```

```css styling
.autocomplete-item[data-highlighted] {
  background: var(--color-kumo-tint);
}

.autocomplete-popup {
  width: var(--anchor-width);
  max-height: min(320px, var(--available-height));
  transform-origin: var(--transform-origin);
}

.autocomplete-popup[data-starting-style],
.autocomplete-popup[data-ending-style] {
  opacity: 0;
  transform: scale(0.96);
}
```
