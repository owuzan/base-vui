<script setup lang="ts">
import { Collapsible } from 'base-vui-core'
import { PhCaretRight } from '@phosphor-icons/vue'
</script>

<template>
  <div class="collapsible-card collapsible-guide">
    <div class="collapsible-guide-header">
      <h4 class="collapsible-guide-title">Connect your domain</h4>
      <p class="collapsible-guide-text">
        Add a CNAME record that points <code>www</code> to <code>acme.pages.dev</code> at your DNS
        provider.
      </p>
    </div>
    <Collapsible.Root>
      <Collapsible.Trigger class="collapsible-trigger">
        <PhCaretRight class="collapsible-trigger-icon" :size="14" weight="bold" />
        Troubleshooting
      </Collapsible.Trigger>
      <Collapsible.Panel hidden-until-found class="collapsible-panel">
        <div class="collapsible-content">
          New records can take up to 48 hours to propagate. If the domain still shows an error after
          that, remove any AAAA record for <code>www</code> and check that the CNAME is not proxied.
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  </div>
</template>
