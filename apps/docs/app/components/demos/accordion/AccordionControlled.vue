<script setup lang="ts">
import { Accordion } from 'base-vui-core'
import { PhCaretDown } from '@phosphor-icons/vue'
import { ref } from 'vue'

const steps = [
  {
    value: 'build',
    title: 'Build',
    body: 'Install dependencies with the lockfile and run the production build.',
  },
  {
    value: 'test',
    title: 'Test',
    body: 'Run unit tests in parallel, then the end-to-end suite against a preview.',
  },
  {
    value: 'deploy',
    title: 'Deploy',
    body: 'Upload the build output and move the production alias once checks pass.',
  },
]

const open = ref<unknown[]>(['build'])
</script>

<template>
  <div class="accordion-stack">
    <div class="accordion-toolbar">
      <button
        type="button"
        class="button"
        data-size="sm"
        @click="open = steps.map((step) => step.value)"
      >
        Expand all
      </button>
      <button type="button" class="button" data-size="sm" @click="open = []">Collapse all</button>
    </div>
    <Accordion.Root v-model="open" multiple class="accordion">
      <Accordion.Item
        v-for="step in steps"
        :key="step.value"
        :value="step.value"
        class="accordion-item"
      >
        <Accordion.Header class="accordion-header">
          <Accordion.Trigger class="accordion-trigger">
            {{ step.title }}
            <PhCaretDown class="accordion-trigger-icon" :size="16" />
          </Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Panel class="accordion-panel">
          <div class="accordion-content">{{ step.body }}</div>
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion.Root>
    <p class="demo-readout">
      Open: <output data-testid="open-steps">{{ open.length ? open.join(', ') : 'none' }}</output>
    </p>
  </div>
</template>
