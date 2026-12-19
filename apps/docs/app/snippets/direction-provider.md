```ts import
import { DirectionProvider, useDirection } from 'base-vui-core'
```

```vue anatomy
<template>
  <div dir="rtl">
    <DirectionProvider direction="rtl">
      <!-- Your app or a part of it -->
    </DirectionProvider>
  </div>
</template>
```

```vue use-direction
<script setup lang="ts">
import { Popover, useDirection } from 'base-vui-core'

const direction = useDirection()
</script>

<template>
  <Popover.Portal>
    <Popover.Positioner :dir="direction">
      <Popover.Popup>
        <slot />
      </Popover.Popup>
    </Popover.Positioner>
  </Popover.Portal>
</template>
```
