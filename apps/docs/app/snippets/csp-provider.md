```ts import
import { CSPProvider } from 'base-vui-core'
```

```vue anatomy
<template>
  <CSPProvider nonce="...">
    <App />
  </CSPProvider>
</template>
```

```ts server
import { randomBytes } from 'node:crypto'

// A fresh nonce for every response, sent in the header and rendered into the page.
const nonce = randomBytes(16).toString('base64')

response.setHeader(
  'Content-Security-Policy',
  [
    `default-src 'self'`,
    `script-src 'self' 'nonce-${nonce}'`,
    `style-src-elem 'self' 'nonce-${nonce}'`,
  ].join('; '),
)
```

```vue nonce
<script setup lang="ts">
import { CSPProvider } from 'base-vui-core'

defineProps<{ nonce: string }>()
</script>

<template>
  <CSPProvider :nonce="nonce">
    <RouterView />
  </CSPProvider>
</template>
```

```vue disable
<template>
  <CSPProvider disable-style-elements>
    <RouterView />
  </CSPProvider>
</template>
```

```css styles
.base-ui-disable-scrollbar {
  scrollbar-width: none;
}

.base-ui-disable-scrollbar::-webkit-scrollbar,
[data-base-ui-scroll-area-viewport]::-webkit-scrollbar {
  display: none;
}

@supports (-webkit-backdrop-filter: none) {
  @layer {
    .base-ui-scroll-area-content {
      --scroll-area-overflow-x-start: initial;
      --scroll-area-overflow-x-end: initial;
      --scroll-area-overflow-y-start: initial;
      --scroll-area-overflow-y-end: initial;
    }
  }
}

.base-ui-hide-native-reveal::-ms-reveal {
  display: none;
}
```

```vue attributes
<template>
  <ClientOnly>
    <ScrollArea.Root>...</ScrollArea.Root>
  </ClientOnly>
</template>
```
