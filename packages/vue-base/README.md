# base-vui

Unstyled, accessible Vue 3 components: an unofficial Vue port of [Base UI](https://base-ui.com). Every component keeps Base UI's parts, data attributes and CSS variables, so you bring your own styles (plain CSS, Tailwind, CSS modules) and get keyboard navigation, focus management, ARIA and floating positioning out of the box. Components render on the server and hydrate cleanly in Nuxt and Vite SSR apps.

**Documentation: [base-vui.dev](https://base-vui.dev)**

## Install

The library is called base-vui and is installed as `base-vui-core`.

```sh
npm install base-vui-core
# pnpm add base-vui-core
# yarn add base-vui-core
```

`vue` 3.5 or newer is a peer dependency.

## Usage

```vue
<script setup lang="ts">
import { Dialog } from 'base-vui-core'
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
.popup[data-starting-style],
.popup[data-ending-style] {
  opacity: 0;
}
</style>
```

Multi-part components are namespaces (`Dialog.Root`, `Select.Item`, ...); single-part components are named exports (`Button`, `Input`, `Separator`, `Toggle`, ...). Use `v-model` / `v-model:open` for controlled state or `defaultValue` / `defaultOpen` for uncontrolled state, and `as` or `asChild` to change the rendered element.

See [base-vui.dev](https://base-vui.dev) for every component, its API reference and live examples.

## Credits

base-vui ports [Base UI](https://base-ui.com) by MUI and the Base UI contributors. It is an independent project, not affiliated with, endorsed by or sponsored by MUI or the Base UI team. "Base UI" is used only to describe what this library ports.

## License

[MIT](https://github.com/owuzan/base-vui/blob/main/LICENSE)
