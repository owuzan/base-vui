<script setup lang="ts">
import { Collapsible } from 'base-vui-core'
import { PhCaretRight } from '@phosphor-icons/vue'

const keys = ['alien-bean-pasta', 'wild-irish-burrito', 'horse-battery-staple']
</script>

<template>
  <Collapsible.Root class="collapsible-card">
    <Collapsible.Trigger class="collapsible-trigger">
      <PhCaretRight class="collapsible-trigger-icon" :size="14" weight="bold" />
      Recovery keys
    </Collapsible.Trigger>
    <Collapsible.Panel class="collapsible-panel">
      <ul class="collapsible-content collapsible-keys">
        <li v-for="key in keys" :key>{{ key }}</li>
      </ul>
    </Collapsible.Panel>
  </Collapsible.Root>
</template>
