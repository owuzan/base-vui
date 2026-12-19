<script setup lang="ts">
import { Tabs } from 'base-vui-core'

const stats = [
  { label: 'Requests', value: '1.24M' },
  { label: 'Error rate', value: '0.04%' },
  { label: 'p95 latency', value: '182 ms' },
]

const projects = [
  { name: 'marketing-site', status: 'Ready' },
  { name: 'billing-api', status: 'Building' },
  { name: 'docs', status: 'Ready' },
]
</script>

<template>
  <Tabs.Root default-value="overview" class="tabs-card">
    <Tabs.List class="tabs-list" data-variant="underline" aria-label="Workspace">
      <Tabs.Tab value="overview" class="tab">Overview</Tabs.Tab>
      <Tabs.Tab value="projects" class="tab">Projects</Tabs.Tab>
      <Tabs.Tab value="account" class="tab">Account</Tabs.Tab>
      <Tabs.Indicator class="tabs-indicator" render-before-hydration />
    </Tabs.List>
    <Tabs.Panel value="overview" class="tabs-panel">
      <dl class="tabs-stats">
        <div v-for="stat in stats" :key="stat.label" class="tabs-stat">
          <dt>{{ stat.label }}</dt>
          <dd>{{ stat.value }}</dd>
        </div>
      </dl>
    </Tabs.Panel>
    <Tabs.Panel value="projects" class="tabs-panel">
      <ul class="tabs-rows">
        <li v-for="project in projects" :key="project.name" class="tabs-row">
          <span>{{ project.name }}</span>
          <span class="badge">{{ project.status }}</span>
        </li>
      </ul>
    </Tabs.Panel>
    <Tabs.Panel value="account" class="tabs-panel">
      <ul class="tabs-rows">
        <li class="tabs-row">
          <span>Plan</span><span class="tabs-muted">Pro, billed yearly</span>
        </li>
        <li class="tabs-row"><span>Seats</span><span class="tabs-muted">8 of 10 used</span></li>
        <li class="tabs-row"><span>Renews</span><span class="tabs-muted">March 1</span></li>
      </ul>
    </Tabs.Panel>
  </Tabs.Root>
</template>
