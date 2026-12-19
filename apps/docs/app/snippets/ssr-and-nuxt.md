```ts nuxtConfig
// nuxt.config.ts
export default defineNuxtConfig({
  // Your own styles for the parts. The package itself ships no CSS.
  css: ['~/assets/css/components.css'],
})
```

```vue component
<!-- app/components/ProjectMenu.vue -->
<script setup lang="ts">
import { Menu } from 'base-vui-core'
</script>

<template>
  <Menu.Root>
    <Menu.Trigger class="button">Project</Menu.Trigger>
    <Menu.Portal>
      <Menu.Positioner class="positioner" :side-offset="8">
        <Menu.Popup class="popup">
          <Menu.Item class="popup-item" @click="navigateTo('/settings')">Settings</Menu.Item>
          <Menu.Item class="popup-item">Duplicate</Menu.Item>
          <Menu.Separator class="popup-separator" />
          <Menu.Item class="popup-item">Delete</Menu.Item>
        </Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  </Menu.Root>
</template>
```

```html serverHtml
<!-- <Field.Root> with a label and a checked <Switch.Root>, as rendered on the server -->
<div>
  <label id="base-ui-label-v-0">Notifications</label>
  <span
    role="switch"
    aria-checked="true"
    tabindex="0"
    aria-labelledby="base-ui-label-v-0"
    data-filled
    data-checked
  >
    <span data-filled data-checked></span>
  </span>
  <input type="checkbox" checked aria-hidden="true" tabindex="-1" id="base-ui-control-v-1" />
</div>
```

```vue ids
<template>
  <Field.Root>
    <Field.Label>Work email</Field.Label>
    <!-- Generated: base-ui-control-v-1. Given: work-email -->
    <Field.Control id="work-email" type="email" />
  </Field.Root>
</template>
```

```ts idPrefix
// app/plugins/id-prefix.ts
// Only needed when two Vue apps share one document, such as a widget embedded in another app.
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.config.idPrefix = 'checkout'
})
```

```vue mismatch
<script setup lang="ts">
import { Collapsible } from 'base-vui-core'
import { onMounted, ref } from 'vue'

// Wrong: localStorage does not exist on the server, and the stored value would make the
// first client render differ from the server HTML.
// const open = ref(localStorage.getItem('filters-open') === 'true')

// Right: render the default on both sides, then restore it once hydrated.
const open = ref(false)
onMounted(() => {
  open.value = localStorage.getItem('filters-open') === 'true'
})
</script>

<template>
  <Collapsible.Root v-model:open="open">
    <Collapsible.Trigger class="button">Filters</Collapsible.Trigger>
    <Collapsible.Panel>...</Collapsible.Panel>
  </Collapsible.Root>
</template>
```

```vue cookie
<script setup lang="ts">
import { Collapsible } from 'base-vui-core'

// The server reads the same cookie as the browser, so both render the same state.
const open = useCookie('filters-open', { default: () => false })
</script>

<template>
  <Collapsible.Root v-model:open="open">
    <Collapsible.Trigger class="button">Filters</Collapsible.Trigger>
    <Collapsible.Panel>...</Collapsible.Panel>
  </Collapsible.Root>
</template>
```

```ts toastManager
// app/utils/toast.ts
import { createToastManager } from 'base-vui-core'

export const toastManager = createToastManager()
```

```vue toastApp
<!-- app/app.vue -->
<script setup lang="ts">
import { Toast } from 'base-vui-core'
</script>

<template>
  <Toast.Provider :toast-manager="toastManager">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <AppToaster />
  </Toast.Provider>
</template>
```

```vue toaster
<!-- app/components/AppToaster.vue -->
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

```ts toastUse
// Anywhere in client code: a click handler, a composable, a $fetch error hook
toastManager.add({ title: 'Project saved', description: 'Changes are live.' })
```
