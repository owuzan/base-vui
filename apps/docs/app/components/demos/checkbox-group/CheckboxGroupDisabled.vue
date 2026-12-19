<script setup lang="ts">
import { Checkbox, CheckboxGroup } from 'base-vui'
import { PhCheck, PhMinus } from '@phosphor-icons/vue'
import { ref, useId } from 'vue'

const categories = [
  {
    value: 'necessary',
    label: 'Strictly necessary',
    description: 'Sign-in, security and load balancing. Always on.',
    disabled: true,
  },
  {
    value: 'analytics',
    label: 'Analytics',
    description: 'Anonymous usage to improve the product.',
  },
  { value: 'marketing', label: 'Marketing', description: 'Measure campaigns on other sites.' },
  { value: 'personalization', label: 'Personalization', description: 'Remember your layout.' },
]
const allCategories = categories.map((category) => category.value)
const consent = ref<string[]>(['necessary'])
const parentId = useId()
</script>

<template>
  <div class="checkbox-group-demo">
    <CheckboxGroup
      v-model="consent"
      :all-values="allCategories"
      :aria-labelledby="parentId"
      class="checkbox-group checkbox-group-cards"
    >
      <label :id="parentId" class="checkbox-group-item checkbox-group-parent">
        <Checkbox.Root parent class="checkbox-group-checkbox">
          <Checkbox.Indicator v-slot="{ indeterminate }" class="checkbox-group-indicator">
            <PhMinus v-if="indeterminate" :size="12" weight="bold" />
            <PhCheck v-else :size="12" weight="bold" />
          </Checkbox.Indicator>
        </Checkbox.Root>
        Accept all cookies
      </label>
      <label
        v-for="category in categories"
        :key="category.value"
        class="checkbox-group-item checkbox-group-card"
      >
        <Checkbox.Root
          :value="category.value"
          :disabled="category.disabled"
          class="checkbox-group-checkbox"
        >
          <Checkbox.Indicator class="checkbox-group-indicator">
            <PhCheck :size="12" weight="bold" />
          </Checkbox.Indicator>
        </Checkbox.Root>
        <span class="checkbox-group-item-text">
          <span class="checkbox-group-item-label">{{ category.label }}</span>
          <span class="checkbox-group-item-description">{{ category.description }}</span>
        </span>
      </label>
    </CheckboxGroup>
    <p class="demo-readout">
      Consent: <output data-testid="consent">{{ consent.join(', ') }}</output>
    </p>
  </div>
</template>
