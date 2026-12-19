<script setup lang="ts">
import { Accordion } from 'base-vui-core'
import { PhCaretDown } from '@phosphor-icons/vue'
import { ref } from 'vue'

const sections = [
  { value: 'billing', title: 'Billing', body: 'Invoices are sent on the first day of each month.' },
  { value: 'members', title: 'Members', body: 'Owners can invite people and change their roles.' },
  { value: 'security', title: 'Security', body: 'Require two-factor authentication for everyone.' },
]
const expanded = ref<string[]>(['billing'])
</script>

<template>
  <div class="customization-stack">
    <div class="customization-actions">
      <button
        type="button"
        class="button"
        data-size="sm"
        @click="expanded = sections.map((section) => section.value)"
      >
        Expand all
      </button>
      <button type="button" class="button" data-size="sm" @click="expanded = []">
        Collapse all
      </button>
    </div>
    <Accordion.Root v-model="expanded" multiple class="accordion">
      <Accordion.Item
        v-for="section in sections"
        :key="section.value"
        :value="section.value"
        class="accordion-item"
      >
        <Accordion.Header class="accordion-header">
          <Accordion.Trigger class="accordion-trigger">
            {{ section.title }}
            <PhCaretDown class="accordion-trigger-icon" :size="16" />
          </Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Panel class="accordion-panel">
          <div class="accordion-content">{{ section.body }}</div>
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion.Root>
    <p class="demo-readout">
      Open <output data-testid="customization-expanded">{{ expanded.join(', ') || 'none' }}</output>
    </p>
  </div>
</template>
