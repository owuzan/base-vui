<script setup lang="ts">
import { Listbox } from 'base-vui-core'
import { PhCheck } from '@phosphor-icons/vue'

const songs = [
  { id: 'harbor-lights', title: 'Harbor Lights', artist: 'The Low Tides', duration: '3:42' },
  { id: 'paper-moons', title: 'Paper Moons', artist: 'Juniper Lane', duration: '4:05' },
  { id: 'static-bloom', title: 'Static Bloom', artist: 'Neon Orchard', duration: '2:58' },
  { id: 'slow-commute', title: 'Slow Commute', artist: 'Field Notes', duration: '5:11' },
  { id: 'glass-houses', title: 'Glass Houses', artist: 'Mara Quinn', duration: '3:27' },
]
</script>

<template>
  <Listbox.Root default-value="paper-moons">
    <div class="listbox">
      <Listbox.Label class="listbox-label">Up next</Listbox.Label>
      <Listbox.List class="listbox-list">
        <Listbox.Item
          v-for="song in songs"
          :key="song.id"
          :value="song.id"
          :label="song.title"
          class="listbox-item"
        >
          <span class="listbox-item-text">
            <span class="listbox-item-title">{{ song.title }}</span>
            <span class="listbox-item-meta">{{ song.artist }}</span>
          </span>
          <span class="listbox-item-trailing">{{ song.duration }}</span>
          <Listbox.ItemIndicator class="listbox-item-indicator">
            <PhCheck :size="16" />
          </Listbox.ItemIndicator>
        </Listbox.Item>
      </Listbox.List>
    </div>
  </Listbox.Root>
</template>
