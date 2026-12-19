<script setup lang="ts">
import { Switch } from 'base-vui-core'
</script>

<template>
  <div class="switch-list">
    <label class="switch-row">
      <span class="switch-row-text">
        <span class="switch-row-title">Two-factor authentication</span>
        <span class="switch-row-description">Required by your organization.</span>
      </span>
      <Switch.Root default-checked read-only class="switch">
        <Switch.Thumb class="switch-thumb" />
      </Switch.Root>
    </label>
    <label class="switch-row">
      <span class="switch-row-text">
        <span class="switch-row-title">Single sign-on</span>
        <span class="switch-row-description">Available on the Enterprise plan.</span>
      </span>
      <Switch.Root disabled class="switch">
        <Switch.Thumb class="switch-thumb" />
      </Switch.Root>
    </label>
    <label class="switch-row">
      <span class="switch-row-text">
        <span class="switch-row-title">Login alerts</span>
        <span class="switch-row-description">Email me when a new device signs in.</span>
      </span>
      <Switch.Root default-checked class="switch">
        <Switch.Thumb class="switch-thumb" />
      </Switch.Root>
    </label>
  </div>
</template>
