```vue classes
<template>
  <Switch.Root v-model:checked="enabled" class="switch" :class="{ 'switch-large': large }">
    <Switch.Thumb class="switch-thumb" />
  </Switch.Root>
</template>
```

```css data-attributes
.switch[data-checked] {
  background: var(--brand);
}

.switch[data-disabled] {
  opacity: 0.5;
  cursor: not-allowed;
}

.menu-item[data-highlighted] {
  background: var(--highlight);
}

.menu-trigger[data-popup-open] {
  background: var(--pressed);
}

.popup[data-side='top'] {
  margin-bottom: 4px;
}
```

```vue slot-state
<template>
  <Collapsible.Root>
    <Collapsible.Trigger v-slot="{ open }">
      {{ open ? 'Hide details' : 'Show details' }}
    </Collapsible.Trigger>
    <Collapsible.Panel>...</Collapsible.Panel>
  </Collapsible.Root>
</template>
```

```ts attribute-names
import { MenuItemDataAttributes, PopoverPositionerCssVariables } from 'base-vui-core'

MenuItemDataAttributes.highlighted // 'data-highlighted'
PopoverPositionerCssVariables.anchorWidth // '--anchor-width'
```

```css css-variables
.select-popup {
  min-width: var(--anchor-width);
  max-height: var(--available-height);
  transform-origin: var(--transform-origin);
}

.accordion-panel {
  height: var(--accordion-panel-height);
}

.tabs-indicator {
  left: var(--active-tab-left);
  width: var(--active-tab-width);
}
```

```css transitions
.popup {
  transition:
    opacity 150ms,
    transform 150ms;
}

.popup[data-starting-style],
.popup[data-ending-style] {
  opacity: 0;
  transform: scale(0.96);
}
```

```css keyframes
.popup {
  animation: popup-in 200ms ease-out;
}

.popup[data-ending-style] {
  animation: popup-out 150ms ease-in forwards;
}

@keyframes popup-in {
  from {
    opacity: 0;
    translate: 0 -6px;
  }
}

@keyframes popup-out {
  to {
    opacity: 0;
    translate: 0 -6px;
  }
}
```

```vue keep-mounted
<template>
  <Popover.Root @open-change-complete="(open) => !open && resetForm()">
    <Popover.Trigger>Feedback</Popover.Trigger>
    <Popover.Portal keep-mounted>
      <Popover.Positioner>
        <Popover.Popup>...</Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>
</template>
```

```vue as
<script setup lang="ts">
import { Dialog, Menu } from 'base-vui-core'
import { RouterLink } from 'vue-router'
</script>

<template>
  <Dialog.Title as="h3">Rename project</Dialog.Title>
  <Menu.LinkItem :as="RouterLink" to="/settings">Settings</Menu.LinkItem>
</template>
```

```vue as-child
<template>
  <Popover.Trigger as-child>
    <IconButton label="Notifications">
      <PhBell />
    </IconButton>
  </Popover.Trigger>
</template>
```

```vue icon-button
<!-- IconButton.vue: one root element, attributes fall through to it -->
<script setup lang="ts">
defineProps<{ label: string }>()
</script>

<template>
  <button type="button" class="icon-button" :aria-label="label">
    <slot />
  </button>
</template>
```

```vue native-button
<template>
  <Toggle as="div" :native-button="false" class="card">...</Toggle>
</template>
```

```vue scoped
<template>
  <Select.Positioner class="positioner">
    <Select.Popup class="popup">...</Select.Popup>
  </Select.Positioner>
</template>

<style scoped>
.positioner {
  z-index: 50;
}

.popup[data-starting-style],
.popup[data-ending-style] {
  opacity: 0;
}
</style>
```

```vue css-modules
<template>
  <Tabs.Tab value="overview" :class="$style.tab">Overview</Tabs.Tab>
</template>

<style module>
.tab[data-active] {
  color: var(--text-strong);
}
</style>
```

```vue tailwind
<template>
  <Menu.Positioner :side-offset="6">
    <Menu.Popup
      class="origin-(--transform-origin) rounded-lg bg-white py-1 shadow-lg transition-[opacity,scale] data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0"
    >
      <Menu.Item
        class="flex cursor-default px-3 py-1.5 text-sm outline-none data-disabled:opacity-50 data-highlighted:bg-gray-100"
      >
        Rename
      </Menu.Item>
    </Menu.Popup>
  </Menu.Positioner>
</template>
```

```vue tailwind-group
<template>
  <Collapsible.Trigger class="group flex items-center gap-2">
    <PhCaretRight class="transition-transform group-data-panel-open:rotate-90" />
    Details
  </Collapsible.Trigger>
  <Collapsible.Panel
    class="h-(--collapsible-panel-height) overflow-hidden transition-all data-ending-style:h-0 data-starting-style:h-0"
  >
    ...
  </Collapsible.Panel>
</template>
```
