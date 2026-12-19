<script setup lang="ts">
import { CSPProvider, Tabs } from 'base-vui-core'

const nonce = 'r4Nd0m-PeR-ReQuEsT'

const plans = [
  { value: 'monthly', label: 'Monthly', price: '$12', note: 'per seat, billed every month' },
  { value: 'yearly', label: 'Yearly', price: '$120', note: 'per seat, two months free' },
  { value: 'lifetime', label: 'Lifetime', price: '$480', note: 'per seat, paid once' },
]
</script>

<template>
  <CSPProvider :nonce="nonce">
    <Tabs.Root default-value="yearly" class="csp-provider-tabs">
      <Tabs.List class="tabs-list" data-variant="segmented" aria-label="Billing period">
        <Tabs.Tab v-for="plan in plans" :key="plan.value" :value="plan.value" class="tab">
          {{ plan.label }}
        </Tabs.Tab>
        <Tabs.Indicator class="tabs-indicator" render-before-hydration />
      </Tabs.List>
      <Tabs.Panel
        v-for="plan in plans"
        :key="plan.value"
        :value="plan.value"
        class="csp-provider-price"
      >
        <strong>{{ plan.price }}</strong>
        <span class="csp-provider-muted">{{ plan.note }}</span>
      </Tabs.Panel>
    </Tabs.Root>
  </CSPProvider>
</template>
