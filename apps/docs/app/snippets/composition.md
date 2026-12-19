```vue as
<script setup lang="ts">
import { Accordion, Menu } from 'base-vui-core'
import { RouterLink } from 'vue-router'
</script>

<template>
  <!-- A tag: match the heading level of the page -->
  <Accordion.Header as="h2">...</Accordion.Header>

  <!-- A component: props the part does not know, like `to`, reach it -->
  <Menu.LinkItem :as="RouterLink" to="/settings">Settings</Menu.LinkItem>
</template>
```

```vue as-child
<template>
  <Popover.Trigger as-child>
    <AppButton variant="ghost">Filters</AppButton>
  </Popover.Trigger>
</template>
```

```vue app-button
<!-- AppButton.vue: one root element, and attributes fall through to it -->
<script setup lang="ts">
defineProps<{ variant?: 'primary' | 'ghost' }>()
</script>

<template>
  <button type="button" class="button" :data-variant="variant">
    <slot />
  </button>
</template>
```

```vue nested
<template>
  <Dialog.Root>
    <Tooltip.Root>
      <Tooltip.Trigger as-child>
        <Dialog.Trigger as-child>
          <Button aria-label="Share"><PhShareNetwork /></Button>
        </Dialog.Trigger>
      </Tooltip.Trigger>
      <Tooltip.Portal>...</Tooltip.Portal>
    </Tooltip.Root>
    <Dialog.Portal>...</Dialog.Portal>
  </Dialog.Root>
</template>
```

```vue merging
<template>
  <Tooltip.Trigger as-child id="share" class="trigger" @click="track('tooltip')">
    <Dialog.Trigger id="share-dialog" class="button" @click="track('dialog')">
      Share
    </Dialog.Trigger>
  </Tooltip.Trigger>
</template>

<!--
  Renders one <button id="share-dialog" class="trigger button" ...>
  A press calls track('tooltip'), then track('dialog').
-->
```

```vue wrapper
<!-- AppTooltip.vue -->
<script setup lang="ts">
import { Tooltip, type TooltipRootProps } from 'base-vui-core'

// `@vue-ignore` keeps the part's props out of the runtime props, so they fall through.
interface Props extends /* @vue-ignore */ TooltipRootProps {
  label: string
}

defineProps<Props>()
</script>

<template>
  <Tooltip.Root>
    <Tooltip.Trigger as-child>
      <slot />
    </Tooltip.Trigger>
    <Tooltip.Portal>
      <Tooltip.Positioner class="positioner" :side-offset="8">
        <Tooltip.Popup class="tooltip-popup">{{ label }}</Tooltip.Popup>
      </Tooltip.Positioner>
    </Tooltip.Portal>
  </Tooltip.Root>
</template>
```

```vue wrapper-usage
<template>
  <!-- `delay`, `v-model:open` and `@open-change` fall through to Tooltip.Root -->
  <AppTooltip v-model:open="hintOpen" label="Bold" :delay="300" @open-change="log">
    <Toggle aria-label="Bold"><PhTextB /></Toggle>
  </AppTooltip>
</template>
```

```vue wrapper-model
<!-- AppDialog.vue -->
<script setup lang="ts">
import { Dialog } from 'base-vui-core'

defineProps<{ title: string }>()
// No default: while the parent passes no v-model, the dialog stays uncontrolled.
const open = defineModel<boolean>('open')
</script>

<template>
  <Dialog.Root v-model:open="open">
    <Dialog.Trigger as-child>
      <slot name="trigger" />
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop class="dialog-backdrop" />
      <Dialog.Popup class="dialog-popup">
        <Dialog.Title class="dialog-title">{{ title }}</Dialog.Title>
        <slot :close="() => (open = false)" />
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
</template>
```

```ts boolean-props
// A declared boolean prop is cast to `false` when it is left out, which makes the part
// controlled. Default it to `undefined` to keep the part uncontrolled.
const props = withDefaults(defineProps<{ open?: boolean; disabled?: boolean }>(), {
  open: undefined,
})
```

```vue template-ref
<script setup lang="ts">
import { Dialog, type DialogRootActions } from 'base-vui-core'
import { useTemplateRef } from 'vue'

const dialog = useTemplateRef<DialogRootActions>('dialog')

async function save() {
  await saveProject()
  dialog.value?.close()
}
</script>

<template>
  <Dialog.Root ref="dialog">...</Dialog.Root>
</template>
```

```vue actions-ref
<script setup lang="ts">
import { Popover, type PopoverRootActions } from 'base-vui-core'
import { shallowRef } from 'vue'

const actions = shallowRef<PopoverRootActions | null>(null)
</script>

<template>
  <!-- Templates unwrap refs, so pass a function that stores the actions -->
  <Popover.Root :actions-ref="(value) => (actions = value)">...</Popover.Root>
  <button type="button" @click="actions?.close()">Close</button>
</template>
```

```vue handle
<script setup lang="ts">
import { Dialog } from 'base-vui-core'

const editDialog = Dialog.createHandle<{ id: string }>()
</script>

<template>
  <Dialog.Trigger :handle="editDialog" :payload="{ id: 'p-1' }">Edit</Dialog.Trigger>

  <Dialog.Root :handle="editDialog" v-slot="{ payload }">
    <Dialog.Portal>
      <Dialog.Popup>Editing {{ payload?.id }}</Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
</template>
```
