<script setup lang="ts">
import { Combobox } from 'base-vui-core'
import { PhCaretUpDown, PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

const people = [
  { id: 'u_1042', name: 'Ada Lovelace', email: 'ada@example.com' },
  { id: 'u_2210', name: 'Grace Hopper', email: 'grace@example.com' },
  { id: 'u_3187', name: 'Katherine Johnson', email: 'katherine@example.com' },
  { id: 'u_4401', name: 'Margaret Hamilton', email: 'margaret@example.com' },
  { id: 'u_5530', name: 'Radia Perlman', email: 'radia@example.com' },
]

const items = Combobox.createItems(people, {
  getValue: (person) => person.id,
  getLabel: (person) => person.name,
})

const assignee = ref<string | null>('u_2210')

const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
</script>

<template>
  <Combobox.Root v-model="assignee" :items="items">
    <div class="combobox-field">
      <Combobox.Label class="field-label">Assignee</Combobox.Label>
      <Combobox.InputGroup class="input-group">
        <Combobox.Input class="input-group-control" placeholder="Search people" />
        <Combobox.Trigger class="input-group-action" aria-label="Show people">
          <PhCaretUpDown :size="16" />
        </Combobox.Trigger>
      </Combobox.InputGroup>
    </div>
    <Combobox.Portal>
      <Combobox.Positioner class="positioner" :side-offset="4">
        <Combobox.Popup class="popup combobox-popup">
          <Combobox.Empty class="combobox-empty">Nobody matches.</Combobox.Empty>
          <Combobox.List v-slot="{ item }" class="combobox-list">
            <Combobox.Item :value="item.id" class="popup-item">
              <span class="combobox-person">
                <span class="combobox-avatar" aria-hidden="true">{{ initials(item.name) }}</span>
                <span class="combobox-item-text">
                  {{ item.name }}
                  <span class="combobox-item-description">{{ item.email }}</span>
                </span>
              </span>
              <Combobox.ItemIndicator class="popup-item-indicator">
                <PhCheck :size="16" />
              </Combobox.ItemIndicator>
            </Combobox.Item>
          </Combobox.List>
        </Combobox.Popup>
      </Combobox.Positioner>
    </Combobox.Portal>
  </Combobox.Root>
  <p class="demo-readout">
    Value: <output data-testid="assignee">{{ assignee ?? 'null' }}</output>
  </p>
</template>
