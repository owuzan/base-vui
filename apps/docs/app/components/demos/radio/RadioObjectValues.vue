<script setup lang="ts">
import { Radio, RadioGroup } from 'base-vui-core'
import { shallowRef } from 'vue'

interface Plan {
  id: string
  name: string
  description: string
  price: number
}

const plans: Plan[] = [
  { id: 'hobby', name: 'Hobby', description: 'One project, community support', price: 0 },
  { id: 'pro', name: 'Pro', description: 'Unlimited projects, email support', price: 20 },
  { id: 'team', name: 'Team', description: 'Shared workspaces, SSO and audit logs', price: 50 },
]
const plan = shallowRef(plans[1]!)
</script>

<template>
  <RadioGroup v-model="plan" aria-label="Plan" class="radio-cards">
    <label v-for="item in plans" :key="item.id" class="radio-card">
      <Radio.Root :value="item" class="radio">
        <Radio.Indicator class="radio-indicator" />
      </Radio.Root>
      <span class="radio-card-text">
        <span class="radio-card-title">{{ item.name }}</span>
        <span class="radio-card-description">{{ item.description }}</span>
      </span>
      <span class="radio-card-price">${{ item.price }}/mo</span>
    </label>
  </RadioGroup>
  <p class="demo-readout">
    Total: <output data-testid="plan-total">{{ plan.name }}, ${{ plan.price }} per month</output>
  </p>
</template>
