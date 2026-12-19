```vue events
<script setup lang="ts">
import { Popover, type PopoverOpenChangeDetails } from 'base-vui-core'

function onOpenChange(open: boolean, details: PopoverOpenChangeDetails) {
  console.log(open, details.reason, details.event, details.trigger)
}
</script>

<template>
  <Popover.Root @open-change="onOpenChange">...</Popover.Root>
</template>
```

```ts details
interface ChangeDetails<Reason extends string> {
  /** Why the component wants to change, e.g. 'trigger-press' or 'escape-key'. */
  reason: Reason
  /** The DOM event that caused the change, when there is one. */
  event: Event | undefined
  /** The element that caused the change, such as the trigger that was pressed. */
  trigger: Element | undefined
  /** Stops the component from applying the change. */
  cancel: () => void
  /** Lets the DOM event reach parent elements where the component would stop it. */
  allowPropagation: () => void
  readonly isCanceled: boolean
  readonly isPropagationAllowed: boolean
}
```

```ts reasons
type PopoverOpenChangeReason =
  | 'trigger-press'
  | 'trigger-hover'
  | 'trigger-focus'
  | 'outside-press'
  | 'escape-key'
  | 'close-press'
  | 'focus-out'
  | 'imperative-action'
  | 'none'
```

```ts cancel
function onOpenChange(open: boolean, details: PopoverOpenChangeDetails) {
  const leaving = details.reason === 'outside-press' || details.reason === 'focus-out'
  if (!open && leaving && draft.value.trim()) details.cancel()
}
```

```ts propagation
function onValueChange(value: string | null, details: ComboboxChangeEventDetails) {
  // Clearing with Escape would stop the key; let it close the dialog as well.
  if (details.reason === 'escape-key') details.allowPropagation()
}
```

```vue prevent-escape
<script setup lang="ts">
import { ref } from 'vue'

const editing = ref(false)

function onKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape' || !editing.value) return
  // The dialog skips an Escape whose default is prevented.
  event.preventDefault()
  editing.value = false
}
</script>

<template>
  <Dialog.Popup>
    <input v-if="editing" aria-label="Project name" @keydown="onKeydown" />
    ...
  </Dialog.Popup>
</template>
```

```vue prevent-handler
<script setup lang="ts">
import { mergeProps, NumberField, type BaseUIEvent } from 'base-vui-core'
import { defineComponent, h } from 'vue'

// Runs before the input's own paste handler and skips it for long pastes.
const GuardedInput = defineComponent({
  inheritAttrs: false,
  setup(_, { attrs }) {
    return () =>
      h(
        'input',
        mergeProps(attrs, {
          onPaste(event: BaseUIEvent<ClipboardEvent>) {
            if ((event.clipboardData?.getData('text') ?? '').length > 12) {
              event.preventDefault()
              event.preventBaseUIHandler()
            }
          },
        }),
      )
  },
})
</script>

<template>
  <NumberField.Root>
    <NumberField.Input :as="GuardedInput" />
  </NumberField.Root>
</template>
```

```vue uncontrolled
<template>
  <!-- The component keeps its own state, starting from the default -->
  <Accordion.Root :default-value="['billing']" multiple>...</Accordion.Root>
  <Dialog.Root default-open>...</Dialog.Root>
</template>
```

```vue controlled
<script setup lang="ts">
import { ref } from 'vue'

const expanded = ref<string[]>(['billing'])
const open = ref(false)
</script>

<template>
  <!-- Your ref holds the state: change it from anywhere -->
  <Accordion.Root v-model="expanded" multiple>...</Accordion.Root>
  <Dialog.Root v-model:open="open">...</Dialog.Root>
  <button type="button" @click="open = true">Open from elsewhere</button>
</template>
```

```vue controlled-split
<template>
  <!-- v-model:open expands to a prop and an update event -->
  <Dialog.Root :open="open" @update:open="(value) => (open = value)">...</Dialog.Root>
</template>
```
