<script setup lang="ts">
import { Collapsible } from 'base-vui-core'
import { PhCaretRight } from '@phosphor-icons/vue'
</script>

<template>
  <Collapsible.Root class="styling-release">
    <div class="styling-release-header">
      <div>
        <p class="styling-release-title">Version 2.4.0</p>
        <p class="styling-release-meta">Released December 12</p>
      </div>
      <Collapsible.Trigger
        class="button styling-release-trigger"
        data-variant="ghost"
        data-size="sm"
      >
        Changes
        <PhCaretRight :size="14" class="styling-release-icon" />
      </Collapsible.Trigger>
    </div>
    <Collapsible.Panel class="styling-release-panel">
      <ul class="styling-release-list">
        <li>Preview deployments for every pull request.</li>
        <li>Faster cold starts for edge functions.</li>
        <li>Audit log export to CSV and JSON.</li>
        <li>Fixed a crash when renaming a project with an emoji.</li>
      </ul>
    </Collapsible.Panel>
  </Collapsible.Root>
</template>
