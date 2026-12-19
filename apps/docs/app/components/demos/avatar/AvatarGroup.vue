<script setup lang="ts">
import { Avatar, Toggle, ToggleGroup, Tooltip } from 'base-vui-core'
import { computed, ref } from 'vue'

const people = [
  { id: 'maya', name: 'Maya Collins', initials: 'MC', photo: '/avatars/maya.jpg' },
  { id: 'daniel', name: 'Daniel Reyes', initials: 'DR', photo: '/avatars/daniel.jpg' },
  { id: 'sofia', name: 'Sofia Marin', initials: 'SM', photo: '/avatars/sofia.jpg' },
  { id: 'kai', name: 'Kai Tanaka', initials: 'KT', photo: '/avatars/kai.jpg' },
  { id: 'priya', name: 'Priya Shah', initials: 'PS', photo: undefined },
]

const assignees = ref<string[]>([])
const summary = computed(
  () =>
    people
      .filter((person) => assignees.value.includes(person.id))
      .map((person) => person.name)
      .join(', ') || 'Everyone',
)
</script>

<template>
  <Tooltip.Provider>
    <ToggleGroup
      v-model="assignees"
      multiple
      class="avatar-group"
      aria-label="Filter tasks by assignee"
    >
      <Tooltip.Root v-for="person in people" :key="person.id">
        <Tooltip.Trigger as-child>
          <Toggle :value="person.id" class="avatar-group-item" :aria-label="person.name">
            <Avatar.Root class="avatar">
              <Avatar.Image :src="person.photo" alt="" class="avatar-image" />
              <Avatar.Fallback class="avatar-fallback">{{ person.initials }}</Avatar.Fallback>
            </Avatar.Root>
          </Toggle>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Positioner class="positioner" :side-offset="8">
            <Tooltip.Popup class="tooltip-popup">
              <Tooltip.Arrow class="tooltip-arrow" />
              {{ person.name }}
            </Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>
    </ToggleGroup>
  </Tooltip.Provider>
  <p class="demo-readout">
    Showing tasks for: <output data-testid="assignees">{{ summary }}</output>
  </p>
</template>
