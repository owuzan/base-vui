```ts import
import type {
  SelectRootProps,
  SelectRootState,
  SelectValueChangeDetails,
  AccordionRootChangeEventDetails,
  PopoverRootChangeEventReason,
} from 'base-vui-core'
```

```ts names
// <Component><Part>Props       SelectRootProps, SelectItemProps, DialogPopupProps
// <Component><Part>State       SelectRootState, TooltipPopupState
// <Component>RootChangeEventDetails / <Component>RootChangeEventReason
//                              Base UI's Root.ChangeEventDetails and Root.ChangeEventReason
// <Component>RootActions       DialogRootActions, PopoverRootActions
// <Component><Part>DataAttributes / CssVariables
//                              SelectTriggerDataAttributes, SelectPositionerCssVariables
```

```vue wrapper
<!-- AppPopover.vue -->
<script setup lang="ts">
import { Popover, type PopoverOpenChangeDetails, type PopoverRootProps } from 'base-vui-core'

interface Props extends /* @vue-ignore */ PopoverRootProps {
  title: string
}

defineProps<Props>()
const emit = defineEmits<{ dismiss: [details: PopoverOpenChangeDetails] }>()

function onOpenChange(open: boolean, details: PopoverOpenChangeDetails) {
  if (!open && details.reason !== 'trigger-press') emit('dismiss', details)
}
</script>

<template>
  <Popover.Root @open-change="onOpenChange">
    <slot name="trigger" />
    <Popover.Portal>
      <Popover.Positioner>
        <Popover.Popup>
          <Popover.Title>{{ title }}</Popover.Title>
          <slot />
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>
</template>
```

```vue wrapper-usage
<template>
  <!-- Checked: `modal` and `default-open` come from PopoverRootProps -->
  <AppPopover title="Filters" modal default-open @dismiss="(details) => log(details.reason)">
    <template #trigger>
      <Popover.Trigger>Filters</Popover.Trigger>
    </template>
  </AppPopover>
</template>
```

```ts state
import type { PopoverPositionerState } from 'base-vui-core'

function placement(state: PopoverPositionerState) {
  return `${state.side}-${state.align}`
}
```

```vue radio-group
<script setup lang="ts">
import { Radio, RadioGroup, type RadioGroupChangeEventDetails } from 'base-vui-core'
import { ref } from 'vue'

type Plan = 'hobby' | 'pro' | 'team'

const plan = ref<Plan>('pro')

// `value` is a Plan: RadioGroup infers its type from v-model.
function onValueChange(value: Plan, details: RadioGroupChangeEventDetails) {
  console.log(value, details.reason)
}
</script>

<template>
  <RadioGroup v-model="plan" @value-change="onValueChange">
    <Radio.Root value="hobby">...</Radio.Root>
    <Radio.Root value="pro">...</Radio.Root>
    <Radio.Root value="team">...</Radio.Root>
  </RadioGroup>
</template>
```

```vue listbox
<script setup lang="ts">
import { Listbox } from 'base-vui-core'
import { ref } from 'vue'

interface Member {
  id: number
  name: string
}

const reviewers = ref<Member[]>([])
</script>

<template>
  <!-- Value is Member: the update handler and the slots use it -->
  <Listbox.Root v-model="reviewers" multiple>...</Listbox.Root>
</template>
```

```vue handle
<script setup lang="ts">
import { Dialog } from 'base-vui-core'

interface Invoice {
  id: string
  total: number
}

const invoiceDialog = Dialog.createHandle<Invoice>()
</script>

<template>
  <Dialog.Trigger :handle="invoiceDialog" :payload="{ id: 'INV-7', total: 120 }">
    View
  </Dialog.Trigger>

  <!-- payload: Invoice | undefined -->
  <Dialog.Root :handle="invoiceDialog" v-slot="{ payload }">
    <Dialog.Portal>
      <Dialog.Popup>{{ payload?.id }}</Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
</template>
```

```vue select
<script setup lang="ts">
import { Select, type SelectValueChangeDetails } from 'base-vui-core'
import { ref } from 'vue'

type Region = 'eu-west' | 'us-east'

const region = ref<Region>('eu-west')

function onValueChange(value: unknown, details: SelectValueChangeDetails) {
  const next = value as Region
  console.log(next, details.reason)
}
</script>

<template>
  <Select.Root v-model="region" @value-change="onValueChange">...</Select.Root>
</template>
```

```ts change-handler
import type { PopoverOpenChangeDetails, PopoverOpenChangeReason } from 'base-vui-core'

const dismissals: PopoverOpenChangeReason[] = ['outside-press', 'escape-key', 'focus-out']

function onOpenChange(open: boolean, details: PopoverOpenChangeDetails) {
  switch (details.reason) {
    case 'trigger-press':
    case 'trigger-hover':
      return track('opened', details.reason)
    case 'imperative-action':
      return
    default:
      if (!open && dismissals.includes(details.reason)) track('dismissed', details.reason)
  }
}
```

```ts data-attributes
import { SelectPositionerCssVariables, SelectTriggerDataAttributes } from 'base-vui-core'

SelectTriggerDataAttributes.popupOpen // 'data-popup-open'
SelectPositionerCssVariables.anchorWidth // '--anchor-width'

// CSS-in-JS
const trigger = css({
  [`&[${SelectTriggerDataAttributes.popupOpen}]`]: { background: 'var(--muted)' },
})
const popup = css({ minWidth: `var(${SelectPositionerCssVariables.anchorWidth})` })
```

```ts data-attributes-test
import { SelectTriggerDataAttributes } from 'base-vui-core'

await userEvent.click(trigger)
expect(trigger).toHaveAttribute(SelectTriggerDataAttributes.popupOpen)
```

```ts attribute-type
import type { SelectTriggerDataAttributes } from 'base-vui-core'

type TriggerAttribute =
  (typeof SelectTriggerDataAttributes)[keyof typeof SelectTriggerDataAttributes]
// 'data-popup-open' | 'data-pressed' | 'data-disabled' | ...
```
