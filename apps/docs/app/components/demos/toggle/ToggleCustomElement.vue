<script setup lang="ts">
import { Toggle } from 'base-vui-core'
import { PhChartLine, PhCheck, PhCloudArrowUp, PhShieldCheck } from '@phosphor-icons/vue'
import { computed, ref } from 'vue'

const addons = ref([
  {
    id: 'backups',
    name: 'Daily backups',
    description: 'Keep 30 days of snapshots and restore in one click.',
    price: 5,
    icon: PhCloudArrowUp,
    added: true,
  },
  {
    id: 'analytics',
    name: 'Advanced analytics',
    description: 'Funnels, retention and exports to your warehouse.',
    price: 12,
    icon: PhChartLine,
    added: false,
  },
  {
    id: 'sso',
    name: 'Single sign-on',
    description: 'SAML and SCIM provisioning for your identity provider.',
    price: 20,
    icon: PhShieldCheck,
    added: false,
  },
])

const total = computed(() =>
  addons.value.reduce((sum, addon) => (addon.added ? sum + addon.price : sum), 0),
)
</script>

<template>
  <div class="toggle-stack">
    <div class="toggle-cards">
      <Toggle
        v-for="addon in addons"
        :key="addon.id"
        v-model:pressed="addon.added"
        as="div"
        :native-button="false"
        class="toggle-card"
        :aria-labelledby="`toggle-addon-${addon.id}`"
        :aria-describedby="`toggle-addon-${addon.id}-description`"
      >
        <component :is="addon.icon" class="toggle-card-icon" :size="20" />
        <div class="toggle-card-body">
          <span :id="`toggle-addon-${addon.id}`" class="toggle-card-title">{{ addon.name }}</span>
          <span :id="`toggle-addon-${addon.id}-description`" class="toggle-card-description">
            {{ addon.description }}
          </span>
        </div>
        <span class="toggle-card-price">${{ addon.price }}/mo</span>
        <span class="toggle-card-check" aria-hidden="true">
          <PhCheck :size="12" weight="bold" />
        </span>
      </Toggle>
    </div>
    <p class="demo-readout">
      Add-ons total <output data-testid="addons-total">${{ total }}/mo</output>
    </p>
  </div>
</template>
