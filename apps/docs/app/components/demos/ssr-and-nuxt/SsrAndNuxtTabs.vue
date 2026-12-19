<script setup lang="ts">
import { Tabs } from 'base-vui-core'

const tabs = [
  {
    value: 'activity',
    label: 'Activity',
    text: 'Deployments, comments and reviews from the last week.',
  },
  { value: 'members', label: 'Members', text: 'Eight people have access to this workspace.' },
  { value: 'billing', label: 'Billing', text: 'Pro plan, billed yearly. Renews on March 1.' },
]
</script>

<template>
  <Tabs.Root default-value="members" class="tabs-card">
    <Tabs.List class="tabs-list" data-variant="underline" aria-label="Workspace sections">
      <Tabs.Tab v-for="tab in tabs" :key="tab.value" :value="tab.value" class="tab">
        {{ tab.label }}
      </Tabs.Tab>
      <Tabs.Indicator class="tabs-indicator" render-before-hydration />
    </Tabs.List>
    <Tabs.Panel v-for="tab in tabs" :key="tab.value" :value="tab.value" class="tabs-panel">
      <p class="tabs-text">{{ tab.text }}</p>
    </Tabs.Panel>
  </Tabs.Root>
</template>
