<script setup lang="ts">
import { Checkbox } from 'base-vui-core'
import { PhCheck } from '@phosphor-icons/vue'
</script>

<template>
  <div class="checkbox-list">
    <label class="checkbox-option">
      <Checkbox.Root default-checked read-only class="checkbox">
        <Checkbox.Indicator class="checkbox-indicator">
          <PhCheck :size="12" weight="bold" />
        </Checkbox.Indicator>
      </Checkbox.Root>
      <span class="checkbox-option-text">
        <span class="checkbox-option-title">Two-factor authentication</span>
        <span class="checkbox-option-description">Required by your organization.</span>
      </span>
    </label>
    <label class="checkbox-option">
      <Checkbox.Root disabled class="checkbox">
        <Checkbox.Indicator class="checkbox-indicator">
          <PhCheck :size="12" weight="bold" />
        </Checkbox.Indicator>
      </Checkbox.Root>
      <span class="checkbox-option-text">
        <span class="checkbox-option-title">Single sign-on</span>
        <span class="checkbox-option-description">Available on the Enterprise plan.</span>
      </span>
    </label>
    <label class="checkbox-option">
      <Checkbox.Root default-checked class="checkbox">
        <Checkbox.Indicator class="checkbox-indicator">
          <PhCheck :size="12" weight="bold" />
        </Checkbox.Indicator>
      </Checkbox.Root>
      <span class="checkbox-option-text">
        <span class="checkbox-option-title">Login alerts</span>
        <span class="checkbox-option-description">Email me when a new device signs in.</span>
      </span>
    </label>
  </div>
</template>
