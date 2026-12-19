<script setup lang="ts">
import { Tabs } from 'base-vui-core'

const plans = [
  { value: 'hobby', label: 'Hobby', price: '$0', features: ['1 project', 'Community support'] },
  { value: 'pro', label: 'Pro', price: '$20', features: ['Unlimited projects', 'Email support'] },
  {
    value: 'team',
    label: 'Team',
    price: '$60',
    features: ['Roles and SSO', 'Priority support'],
  },
]
</script>

<template>
  <Tabs.Root default-value="pro" class="tabs-card">
    <Tabs.List class="tabs-list" data-variant="segmented" aria-label="Plans">
      <Tabs.Tab v-for="plan in plans" :key="plan.value" :value="plan.value" class="tab tabs-grow">
        {{ plan.label }}
      </Tabs.Tab>
      <Tabs.Indicator class="tabs-indicator" />
    </Tabs.List>
    <div class="tabs-slide-viewport">
      <Tabs.Panel
        v-for="plan in plans"
        :key="plan.value"
        :value="plan.value"
        class="tabs-panel tabs-slide-panel"
      >
        <p class="tabs-price">{{ plan.price }}<span class="tabs-muted"> per month</span></p>
        <ul class="tabs-features">
          <li v-for="feature in plan.features" :key="feature">{{ feature }}</li>
        </ul>
      </Tabs.Panel>
    </div>
  </Tabs.Root>
</template>
