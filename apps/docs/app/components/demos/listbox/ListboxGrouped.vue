<script setup lang="ts">
import { Listbox } from 'base-vui-core'
import { PhCheck } from '@phosphor-icons/vue'

const teams = [
  {
    name: 'Engineering',
    members: [
      { id: 'mira', name: 'Mira Chen', initials: 'MC' },
      { id: 'jonas', name: 'Jonas Weber', initials: 'JW' },
      { id: 'priya', name: 'Priya Nair', initials: 'PN', away: true },
    ],
  },
  {
    name: 'Design',
    members: [
      { id: 'lena', name: 'Lena Okafor', initials: 'LO' },
      { id: 'tomas', name: 'Tomás Ruiz', initials: 'TR' },
    ],
  },
]
</script>

<template>
  <Listbox.Root default-value="jonas">
    <div class="listbox">
      <Listbox.Label class="listbox-label">Assign to</Listbox.Label>
      <Listbox.List class="listbox-list">
        <Listbox.Group v-for="team in teams" :key="team.name" class="listbox-group">
          <Listbox.GroupLabel class="listbox-group-label">{{ team.name }}</Listbox.GroupLabel>
          <Listbox.Item
            v-for="member in team.members"
            :key="member.id"
            :value="member.id"
            :label="member.name"
            :disabled="member.away"
            class="listbox-item"
          >
            <span class="listbox-avatar" aria-hidden="true">{{ member.initials }}</span>
            <span class="listbox-item-text">
              <span class="listbox-item-title">{{ member.name }}</span>
              <span v-if="member.away" class="listbox-item-meta">Out of office</span>
            </span>
            <Listbox.ItemIndicator class="listbox-item-indicator">
              <PhCheck :size="16" />
            </Listbox.ItemIndicator>
          </Listbox.Item>
        </Listbox.Group>
      </Listbox.List>
    </div>
  </Listbox.Root>
</template>
