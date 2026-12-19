<script setup lang="ts">
import { Button, Switch } from 'base-vui-core'
import { PhArrowCounterClockwise, PhLock, PhRocketLaunch } from '@phosphor-icons/vue'
import { ref } from 'vue'

const frozen = ref(true)
</script>

<template>
  <div class="button-stack">
    <label class="switch-label">
      <Switch.Root v-model:checked="frozen" class="switch">
        <Switch.Thumb class="switch-thumb" />
      </Switch.Root>
      Freeze deployments
    </label>
    <div class="button-row">
      <Button class="button" data-variant="primary" :disabled="frozen">
        <PhRocketLaunch :size="16" />
        Deploy
      </Button>
      <Button v-slot="{ disabled }" class="button" :disabled="frozen" focusable-when-disabled>
        <component :is="disabled ? PhLock : PhArrowCounterClockwise" :size="16" />
        {{ disabled ? 'Rollback locked' : 'Roll back' }}
      </Button>
    </div>
  </div>
</template>
