<script setup lang="ts">
import { Tabs } from 'base-vui-core'
import { ref } from 'vue'

const steps = [
  {
    value: 'shipping',
    label: 'Shipping',
    text: 'Standard delivery to Berlin. Arrives in 2 to 4 days.',
  },
  {
    value: 'payment',
    label: 'Payment',
    text: 'Visa ending in 4242. You are charged when the order ships.',
  },
  { value: 'review', label: 'Review', text: '2 items, $148.00 including shipping and taxes.' },
]

const step = ref('shipping')
const index = () => steps.findIndex((item) => item.value === step.value)
const go = (offset: number) => (step.value = steps[index() + offset]!.value)
</script>

<template>
  <Tabs.Root v-model="step" class="tabs-card">
    <Tabs.List class="tabs-list" data-variant="segmented" aria-label="Checkout steps">
      <Tabs.Tab v-for="item in steps" :key="item.value" :value="item.value" class="tab tabs-grow">
        {{ item.label }}
      </Tabs.Tab>
      <Tabs.Indicator class="tabs-indicator" />
    </Tabs.List>
    <Tabs.Panel v-for="item in steps" :key="item.value" :value="item.value" class="tabs-panel">
      <p class="tabs-text">{{ item.text }}</p>
    </Tabs.Panel>
    <div class="tabs-actions">
      <button type="button" class="button" :disabled="index() === 0" @click="go(-1)">Back</button>
      <button
        type="button"
        class="button"
        data-variant="primary"
        :disabled="index() === steps.length - 1"
        @click="go(1)"
      >
        Continue
      </button>
    </div>
  </Tabs.Root>
  <p class="demo-readout">
    Step: <output data-testid="checkout-step">{{ step }}</output>
  </p>
</template>
