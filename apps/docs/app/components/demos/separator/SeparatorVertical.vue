<script setup lang="ts">
import { Separator } from 'base-vui-core'

const stats = [
  { label: 'Requests', value: '1.2M', change: '+8%' },
  { label: 'Error rate', value: '0.04%', change: '-0.01%' },
  { label: 'p95 latency', value: '182 ms', change: '-12 ms' },
]
</script>

<template>
  <section class="separator-stats" aria-label="Last 24 hours">
    <template v-for="(stat, index) in stats" :key="stat.label">
      <Separator v-if="index > 0" orientation="vertical" class="separator" />
      <div class="separator-stat">
        <span class="separator-stat-label">{{ stat.label }}</span>
        <span class="separator-stat-value">{{ stat.value }}</span>
        <span class="separator-stat-change">{{ stat.change }}</span>
      </div>
    </template>
  </section>
</template>
