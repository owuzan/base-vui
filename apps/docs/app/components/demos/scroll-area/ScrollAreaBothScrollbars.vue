<script setup lang="ts">
import { ScrollArea } from 'base-vui-core'

const columns = ['Service', 'Region', 'Requests', 'p50', 'p95', 'Errors', 'CPU', 'Memory', 'Owner']
const services = [
  ['api-gateway', 'eu-west', '1.2M', '38 ms', '112 ms', '0.02%', '41%', '1.8 GB', 'Platform'],
  ['auth', 'eu-west', '840K', '22 ms', '64 ms', '0.01%', '18%', '612 MB', 'Identity'],
  ['billing', 'us-east', '96K', '71 ms', '240 ms', '0.12%', '27%', '1.1 GB', 'Payments'],
  ['checkout', 'us-east', '310K', '54 ms', '180 ms', '0.08%', '35%', '1.4 GB', 'Payments'],
  ['images', 'ap-south', '2.4M', '12 ms', '48 ms', '0.00%', '62%', '3.2 GB', 'Media'],
  ['notifications', 'eu-west', '520K', '9 ms', '31 ms', '0.04%', '11%', '384 MB', 'Growth'],
  ['search', 'us-west', '670K', '46 ms', '150 ms', '0.03%', '58%', '4.6 GB', 'Discovery'],
  ['sessions', 'eu-west', '1.9M', '4 ms', '15 ms', '0.00%', '22%', '2.1 GB', 'Identity'],
  ['uploads', 'ap-south', '48K', '310 ms', '1.2 s', '0.31%', '19%', '820 MB', 'Media'],
  ['webhooks', 'us-east', '230K', '88 ms', '410 ms', '0.22%', '14%', '512 MB', 'Platform'],
]
</script>

<template>
  <ScrollArea.Root class="scroll-area scroll-area-card scroll-area-table-card">
    <ScrollArea.Viewport class="scroll-area-viewport" aria-label="Service metrics">
      <ScrollArea.Content>
        <table class="scroll-area-table">
          <thead>
            <tr>
              <th v-for="column in columns" :key="column" scope="col">{{ column }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in services" :key="row[0]">
              <td v-for="(cell, index) in row" :key="index">{{ cell }}</td>
            </tr>
          </tbody>
        </table>
      </ScrollArea.Content>
    </ScrollArea.Viewport>
    <ScrollArea.Scrollbar orientation="vertical" class="scrollbar">
      <ScrollArea.Thumb class="scrollbar-thumb" />
    </ScrollArea.Scrollbar>
    <ScrollArea.Scrollbar orientation="horizontal" class="scrollbar">
      <ScrollArea.Thumb class="scrollbar-thumb" />
    </ScrollArea.Scrollbar>
    <ScrollArea.Corner class="scroll-area-corner" />
  </ScrollArea.Root>
</template>
