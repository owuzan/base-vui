```css transitions
.popover-popup {
  transform-origin: var(--transform-origin);
  transition:
    opacity 150ms,
    transform 150ms cubic-bezier(0.22, 1, 0.36, 1);
}

.popover-popup[data-starting-style],
.popover-popup[data-ending-style] {
  opacity: 0;
  transform: scale(0.96);
}
```

```css keyframes
.dialog-popup[data-open] {
  animation: dialog-in 320ms cubic-bezier(0.22, 1, 0.36, 1);
}

/* forwards holds the last frame until the popup is removed. */
.dialog-popup[data-closed] {
  animation: dialog-out 180ms ease-in forwards;
}

@keyframes dialog-in {
  from {
    opacity: 0;
    transform: translateY(24px) scale(0.94);
  }
}

@keyframes dialog-out {
  to {
    opacity: 0;
    transform: translateY(12px) scale(0.98);
  }
}
```

```vue keep-mounted
<template>
  <Popover.Root>
    <Popover.Trigger>Notifications</Popover.Trigger>
    <Popover.Portal keep-mounted>...</Popover.Portal>
  </Popover.Root>

  <Collapsible.Root>
    <Collapsible.Trigger>Details</Collapsible.Trigger>
    <Collapsible.Panel keep-mounted>...</Collapsible.Panel>
  </Collapsible.Root>

  <Accordion.Root hidden-until-found>...</Accordion.Root>
</template>
```

```css hidden
/* A display value on the part would override the hidden attribute. */
.notifications-popup[hidden] {
  display: none;
}
```

```css panel-size
.accordion-panel {
  height: var(--accordion-panel-height);
  overflow: hidden;
  transition: height 200ms cubic-bezier(0.22, 1, 0.36, 1);
}

.accordion-panel[data-starting-style],
.accordion-panel[data-ending-style] {
  height: 0;
}
```

```vue open-change-complete
<template>
  <Dialog.Root @open-change-complete="(open) => !open && resetForm()">...</Dialog.Root>
</template>
```

```vue manual-unmount
<script setup lang="ts">
import { Dialog, type DialogOpenChangeDetails, type DialogRootActions } from 'base-vui-core'
import { useTemplateRef } from 'vue'

const dialog = useTemplateRef<DialogRootActions>('dialog')

function onOpenChange(open: boolean, details: DialogOpenChangeDetails) {
  if (!open) details.preventUnmountOnClose()
}

// Call once your exit animation has finished.
function onExitFinished() {
  dialog.value?.unmount()
}
</script>

<template>
  <Dialog.Root ref="dialog" @open-change="onOpenChange">...</Dialog.Root>
</template>
```

```css reduced-motion
@media (prefers-reduced-motion: reduce) {
  .popover-popup,
  .accordion-panel {
    transition: none;
  }

  .dialog-popup[data-open],
  .dialog-popup[data-closed] {
    animation: none;
  }
}
```
