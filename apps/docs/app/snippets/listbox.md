```ts import
import { Listbox } from 'base-vui-core'
```

```vue anatomy
<template>
  <Listbox.Root>
    <Listbox.Label />
    <Listbox.List>
      <Listbox.Item>
        <Listbox.ItemIndicator />
      </Listbox.Item>
      <Listbox.Group>
        <Listbox.GroupLabel />
        <Listbox.Item />
      </Listbox.Group>
    </Listbox.List>
  </Listbox.Root>
</template>
```

```css styling
.listbox-item:hover,
.listbox-item[data-highlighted] {
  background: var(--color-kumo-tint);
}

.listbox-item[data-selected] {
  font-weight: 500;
}

.listbox-item:focus-visible {
  box-shadow: inset 0 0 0 2px var(--color-kumo-brand);
}

.listbox-item[data-disabled] {
  opacity: 0.5;
}
```

```vue value
<script setup lang="ts">
import { Listbox } from 'base-vui-core'
import { ref } from 'vue'

interface Member {
  id: string
  name: string
}

const members: Member[] = [
  { id: 'mira', name: 'Mira Chen' },
  { id: 'jonas', name: 'Jonas Weber' },
]
const assignee = ref<Member | null>(members[0]!)
</script>

<template>
  <Listbox.Root v-model="assignee">
    <Listbox.List aria-label="Assignee">
      <Listbox.Item v-for="member in members" :key="member.id" :value="member">
        {{ member.name }}
      </Listbox.Item>
    </Listbox.List>
  </Listbox.Root>
</template>
```
