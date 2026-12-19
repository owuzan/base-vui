<script setup lang="ts">
import { Radio, RadioGroup } from 'base-vui-core'
import { ref } from 'vue'

const plans = [
  { value: 'hobby', name: 'Hobby', price: 'Free', detail: '1 project, community support' },
  { value: 'pro', name: 'Pro', price: '$20/mo', detail: 'Unlimited projects, email support' },
  { value: 'team', name: 'Team', price: '$60/mo', detail: 'Shared workspaces, SSO, audit log' },
  {
    value: 'enterprise',
    name: 'Enterprise',
    price: 'Contact us',
    detail: 'Available on annual contracts',
    disabled: true,
  },
]
const plan = ref('pro')
</script>

<template>
  <div class="styling-stack">
    <RadioGroup v-model="plan" aria-label="Plan" class="styling-plans">
      <label v-for="item in plans" :key="item.value" class="styling-plan">
        <Radio.Root :value="item.value" :disabled="item.disabled" class="styling-plan-radio">
          <Radio.Indicator class="styling-plan-dot" />
        </Radio.Root>
        <span class="styling-plan-body">
          <span class="styling-plan-name">{{ item.name }}</span>
          <span class="styling-plan-detail">{{ item.detail }}</span>
        </span>
        <span class="styling-plan-price">{{ item.price }}</span>
      </label>
    </RadioGroup>
    <p class="demo-readout">
      Selected plan <output data-testid="plan">{{ plan }}</output>
    </p>
  </div>
</template>
