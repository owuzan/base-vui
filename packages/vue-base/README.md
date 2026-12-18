# @owuzan/vue-base

Headless, accessible Vue 3 components: a port of [Base UI](https://base-ui.com) with the same
parts, data attributes and CSS variables. No styles ship with the library. Works with SSR
(Nuxt, Vite SSR) and client-only apps.

## Install

```sh
pnpm add @owuzan/vue-base
# or: npm install @owuzan/vue-base
```

`vue` 3.5 or newer is a peer dependency.

## Usage

```vue
<script setup lang="ts">
import { Dialog } from '@owuzan/vue-base'
</script>

<template>
  <Dialog.Root>
    <Dialog.Trigger>Open</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop class="backdrop" />
      <Dialog.Popup class="popup">
        <Dialog.Title>Title</Dialog.Title>
        <Dialog.Description>Description</Dialog.Description>
        <Dialog.Close>Close</Dialog.Close>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
</template>

<style>
.popup[data-open] {
  /* style with Base UI data attributes */
}
</style>
```

Multi-part components are namespaces (`Dialog.Root`, `Select.Item`, ...). Single-part
components are named exports (`Button`, `Input`, `Separator`, `Toggle`, ...).

- `v-model:open` / `defaultOpen` and `v-model` / `defaultValue` for controlled and
  uncontrolled state.
- Every part accepts `as` (tag or component) and `asChild`.
- Style through data attributes (`data-open`, `data-highlighted`, `data-side`, ...) and CSS
  variables (`--anchor-width`, `--available-height`, ...), exactly as in Base UI.

## SSR

Components render on the server and hydrate without mismatches. Portaled popups (dialogs,
menus, selects, toasts, ...) are not rendered on the server: an initially open popup appears
right after hydration. Ids come from Vue's `useId`, so server and client ids match.

## License

MIT
