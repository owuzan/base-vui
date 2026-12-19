<script setup lang="ts">
import { Toggle } from 'base-vui-core'
import { PhPushPin } from '@phosphor-icons/vue'
import { computed, ref } from 'vue'

const limit = 3

const projects = ref([
  { name: 'Marketing site', pinned: true },
  { name: 'Billing service', pinned: true },
  { name: 'Mobile app', pinned: false },
  { name: 'Design system', pinned: false },
  { name: 'Data warehouse', pinned: false },
])

const pinnedCount = computed(() => projects.value.filter((project) => project.pinned).length)
</script>

<template>
  <div class="toggle-stack">
    <ul class="toggle-list" aria-label="Projects">
      <li v-for="project in projects" :key="project.name" class="toggle-list-item">
        <span>{{ project.name }}</span>
        <Toggle
          v-slot="{ pressed }"
          v-model:pressed="project.pinned"
          :disabled="!project.pinned && pinnedCount >= limit"
          class="toggle toggle-pin"
          data-size="sm"
          data-shape="square"
          :aria-label="`Pin ${project.name}`"
        >
          <PhPushPin :size="16" :weight="pressed ? 'fill' : 'regular'" />
        </Toggle>
      </li>
    </ul>
    <p class="demo-readout">
      Pinned <output data-testid="pinned">{{ pinnedCount }}</output> of {{ limit }}
    </p>
  </div>
</template>
