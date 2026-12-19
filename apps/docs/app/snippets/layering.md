```vue portal
<template>
  <Popover.Root>
    <Popover.Trigger>Share</Popover.Trigger>
    <!-- Renders a <div> at the end of <body> while the popover is open -->
    <Popover.Portal class="popover-portal">
      <Popover.Positioner>
        <Popover.Popup>...</Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>

  <!-- A selector, an element or a shadow root -->
  <Popover.Portal container="#overlays">...</Popover.Portal>
  <Popover.Portal :container="panelElement">...</Popover.Portal>
</template>
```

```css isolation
/* Page content forms one stacking context, so portals always paint above it. */
#app,
#__nuxt {
  isolation: isolate;
}
```

```vue tree
<template>
  <Dialog.Root>
    <Dialog.Trigger>Deploy settings</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Popup>
        <!-- A child layer of the dialog, even though its popup is portaled next to it -->
        <Select.Root>
          <Select.Trigger />
          <Select.Portal>...</Select.Portal>
        </Select.Root>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
</template>
```

```vue nested
<template>
  <Dialog.Root>
    <Dialog.Trigger>Billing</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop />
      <Dialog.Popup>
        <Dialog.Root>
          <Dialog.Trigger>Change plan</Dialog.Trigger>
          <Dialog.Portal>
            <!-- A nested dialog renders no backdrop unless you pass force-render -->
            <Dialog.Backdrop />
            <Dialog.Popup>...</Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
</template>
```

```css nested-styling
.dialog-popup {
  transition:
    scale 150ms,
    translate 150ms;
}

/* --nested-dialogs counts the dialogs open on top of this one. */
.dialog-popup[data-nested-dialog-open] {
  scale: calc(1 - 0.05 * var(--nested-dialogs));
  translate: -50% calc(-12px * var(--nested-dialogs));
}
```

```vue modal
<template>
  <!-- Focus stays inside, but the page scrolls and outside presses go through -->
  <Dialog.Root modal="trap-focus">...</Dialog.Root>

  <!-- Opt in: lock scroll and only close when the user presses outside -->
  <Popover.Root modal>...</Popover.Root>

  <!-- Opt out: the page stays scrollable and outside presses reach their target -->
  <Select.Root :modal="false">...</Select.Root>
</template>
```

```vue focus
<script setup lang="ts">
import { Dialog } from 'base-vui'
import { ref } from 'vue'

const nameInput = ref<HTMLInputElement | null>(null)
const helpLink = ref<HTMLAnchorElement | null>(null)
</script>

<template>
  <Dialog.Root>
    <Dialog.Trigger>Rename</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Popup :initial-focus="nameInput" :final-focus="helpLink">
        <input ref="nameInput" />
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
  <a ref="helpLink" href="/help/renaming">Renaming projects</a>
</template>
```

```css scroll-lock
/* Hide page-level floating controls while a modal layer is open. */
html[data-base-ui-scroll-locked] .back-to-top {
  visibility: hidden;
}
```

```vue toasts
<template>
  <Toast.Provider>
    <RouterView />
    <!-- Render the viewport once, next to the app, not inside a dialog -->
    <Toast.Portal>
      <Toast.Viewport class="toast-viewport">...</Toast.Viewport>
    </Toast.Portal>
  </Toast.Provider>
</template>
```

```css z-index
#__nuxt {
  isolation: isolate;
}

/* Dialogs, drawers and their backdrops */
.dialog-backdrop,
.dialog-popup {
  position: fixed;
  z-index: 40;
}

/* Positioners of menus, selects, popovers and tooltips */
.positioner {
  z-index: 50;
}

/* Mounted once, before any dialog opens, so it needs the highest value */
.toast-viewport {
  position: fixed;
  z-index: 60;
}
```
