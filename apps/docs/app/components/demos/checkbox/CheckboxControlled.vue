<script setup lang="ts">
import { Checkbox } from 'base-vui-core'
import { PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

const autoDeploy = ref(true)
</script>

<template>
  <div class="checkbox-stack">
    <label class="checkbox-label">
      <Checkbox.Root v-model:checked="autoDeploy" class="checkbox">
        <Checkbox.Indicator class="checkbox-indicator">
          <PhCheck :size="12" weight="bold" />
        </Checkbox.Indicator>
      </Checkbox.Root>
      Deploy on every push to main
    </label>
    <button type="button" class="button" data-size="sm" @click="autoDeploy = !autoDeploy">
      {{ autoDeploy ? 'Pause deploys' : 'Resume deploys' }}
    </button>
  </div>
  <p class="demo-readout">
    Checked: <output data-testid="auto-deploy">{{ autoDeploy }}</output>
  </p>
</template>
