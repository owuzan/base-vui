<script setup lang="ts">
import { Toggle, ToggleGroup } from 'base-vui-core'
import { computed, ref } from 'vue'

const statuses = [
  { value: 'open', label: 'Open' },
  { value: 'review', label: 'In review' },
  { value: 'closed', label: 'Closed' },
]

const issues = [
  { id: 412, title: 'Billing page shows the wrong currency', status: 'open' },
  { id: 409, title: 'Add SAML login for enterprise workspaces', status: 'review' },
  { id: 405, title: 'Webhook retries ignore the backoff setting', status: 'open' },
  { id: 398, title: 'Dark theme contrast in the audit log', status: 'closed' },
  { id: 391, title: 'Export usage reports as CSV', status: 'review' },
]

const filters = ref(['open', 'review'])
const visible = computed(() => issues.filter((issue) => filters.value.includes(issue.status)))
</script>

<template>
  <div class="toggle-group-stack">
    <div class="toggle-group-header">
      <ToggleGroup v-model="filters" multiple class="toggle-group" aria-label="Filter by status">
        <Toggle
          v-for="status in statuses"
          :key="status.value"
          :value="status.value"
          class="toggle-group-item"
        >
          {{ status.label }}
        </Toggle>
      </ToggleGroup>
      <button
        type="button"
        class="button"
        data-variant="ghost"
        data-size="sm"
        :disabled="!filters.length"
        @click="filters = []"
      >
        Clear filters
      </button>
    </div>
    <ul class="toggle-group-issues" aria-label="Issues">
      <li v-for="issue in visible" :key="issue.id" class="toggle-group-issue">
        <span class="toggle-group-issue-status" :data-status="issue.status" aria-hidden="true" />
        <span class="toggle-group-issue-title">{{ issue.title }}</span>
      </li>
      <li v-if="!visible.length" class="toggle-group-empty">No issues match these filters.</li>
    </ul>
    <p class="demo-readout">
      Showing <output data-testid="issue-count">{{ visible.length }}</output> of
      {{ issues.length }} issues
    </p>
  </div>
</template>
