<script setup lang="ts">
import { Collapsible } from 'base-vui-core'
import { PhCaretRight } from '@phosphor-icons/vue'
</script>

<template>
  <div class="collapsible-card">
    <Collapsible.Root class="collapsible-row">
      <Collapsible.Trigger class="collapsible-trigger">
        <PhCaretRight class="collapsible-trigger-icon" :size="14" weight="bold" />
        Usage this month
      </Collapsible.Trigger>
      <Collapsible.Panel class="collapsible-panel">
        <div class="collapsible-content">
          1.2 million requests and 38 GB of bandwidth, 64% of the Pro plan.
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
    <Collapsible.Root disabled class="collapsible-row">
      <Collapsible.Trigger class="collapsible-trigger">
        <PhCaretRight class="collapsible-trigger-icon" :size="14" weight="bold" />
        Payment methods
        <span class="badge">Owner only</span>
      </Collapsible.Trigger>
      <Collapsible.Panel class="collapsible-panel">
        <div class="collapsible-content">Visa ending in 4242, expires 08/28.</div>
      </Collapsible.Panel>
    </Collapsible.Root>
  </div>
</template>
