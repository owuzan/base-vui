<script setup lang="ts">
import { Tabs } from 'base-vui-core'
import { PhBell, PhCreditCard, PhShieldCheck, PhUser } from '@phosphor-icons/vue'

const sections = [
  {
    value: 'profile',
    label: 'Profile',
    icon: PhUser,
    text: 'Your name, avatar and the email address teammates see.',
  },
  {
    value: 'notifications',
    label: 'Notifications',
    icon: PhBell,
    text: 'Choose which deploys, comments and mentions send you an email.',
  },
  {
    value: 'security',
    label: 'Security',
    icon: PhShieldCheck,
    text: 'Passkeys, two-factor authentication and active sessions.',
  },
  {
    value: 'billing',
    label: 'Billing',
    icon: PhCreditCard,
    text: 'Invoices and payment methods.',
    disabled: true,
  },
]
</script>

<template>
  <Tabs.Root default-value="profile" orientation="vertical" class="tabs-vertical">
    <Tabs.List class="tabs-vertical-list" activate-on-focus aria-label="Settings">
      <Tabs.Tab
        v-for="section in sections"
        :key="section.value"
        :value="section.value"
        :disabled="section.disabled"
        class="tabs-vertical-tab"
      >
        <component :is="section.icon" :size="16" />
        {{ section.label }}
      </Tabs.Tab>
      <Tabs.Indicator class="tabs-vertical-indicator" />
    </Tabs.List>
    <Tabs.Panel
      v-for="section in sections"
      :key="section.value"
      :value="section.value"
      class="tabs-panel tabs-vertical-panel"
    >
      <h3 class="tabs-heading">{{ section.label }}</h3>
      <p class="tabs-text">{{ section.text }}</p>
    </Tabs.Panel>
  </Tabs.Root>
</template>
