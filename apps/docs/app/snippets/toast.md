```ts import
import { Toast, createToastManager, useToastManager } from 'base-vui-core'
```

```vue anatomy
<template>
  <Toast.Provider>
    <Toast.Portal>
      <Toast.Viewport>
        <!-- Stacked toasts -->
        <Toast.Root>
          <Toast.Content>
            <Toast.Title />
            <Toast.Description />
            <Toast.Action />
            <Toast.Close />
          </Toast.Content>
        </Toast.Root>

        <!-- Anchored toasts -->
        <Toast.Positioner>
          <Toast.Root>
            <Toast.Arrow />
            <Toast.Description />
          </Toast.Root>
        </Toast.Positioner>
      </Toast.Viewport>
    </Toast.Portal>
  </Toast.Provider>
</template>
```

```ts manager
// toasts.ts
import { createToastManager } from 'base-vui-core'

export const toastManager = createToastManager()

// Anywhere in client code: a store, a fetch wrapper, a router guard in the browser
toastManager.add({ title: 'Signed out', description: 'Your session expired.' })
```

```vue app
<!-- App.vue -->
<script setup lang="ts">
import { Toast } from 'base-vui-core'
import { toastManager } from './toasts'
import Toaster from './Toaster.vue'
</script>

<template>
  <Toast.Provider :toast-manager="toastManager">
    <RouterView />
    <Toaster />
  </Toast.Provider>
</template>
```

```vue toaster
<!-- Toaster.vue -->
<script setup lang="ts">
import { Toast, useToastManager } from 'base-vui-core'

const { toasts } = useToastManager()
</script>

<template>
  <Toast.Portal>
    <Toast.Viewport class="toast-viewport">
      <Toast.Root v-for="toast in toasts" :key="toast.id" :toast class="toast">
        <Toast.Content class="toast-content">
          <Toast.Title class="toast-title" />
          <Toast.Description class="toast-description" />
        </Toast.Content>
        <Toast.Close class="toast-close" aria-label="Dismiss notification">×</Toast.Close>
      </Toast.Root>
    </Toast.Viewport>
  </Toast.Portal>
</template>
```

```ts use
const { add, close, update, promise } = useToastManager()

const id = add({ title: 'Uploading', type: 'loading', timeout: 0 })
update(id, { title: 'Uploaded', type: 'success', timeout: 5000 })
close(id)
```

```css styling
.toast {
  --offset-y: calc(var(--toast-offset-y) * -1 + var(--toast-index) * var(--gap) * -1);
  position: absolute;
  bottom: 0;
  z-index: calc(1000 - var(--toast-index));
  height: var(--toast-frontmost-height, var(--toast-height));
  transform: translateY(calc(var(--toast-index) * var(--gap) * -1))
    scale(calc(1 - var(--toast-index) * 0.05));
}

.toast[data-expanded] {
  height: var(--toast-height);
  transform: translateY(var(--offset-y));
}

.toast-content[data-behind]:not([data-expanded]) {
  opacity: 0;
}

.toast[data-starting-style],
.toast[data-ending-style] {
  opacity: 0;
  transform: translateY(150%);
}
```
