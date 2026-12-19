<script setup lang="ts">
import { Checkbox, CheckboxGroup } from 'base-vui'
import { PhCheck } from '@phosphor-icons/vue'
import { useId } from 'vue'

const protocols = [
  { value: 'http', label: 'HTTP' },
  { value: 'https', label: 'HTTPS' },
  { value: 'ws', label: 'WebSocket' },
]
const id = useId()
</script>

<template>
  <CheckboxGroup :aria-labelledby="`${id}-label`" :default-value="['https']" class="checkbox-group">
    <div :id="`${id}-label`" class="checkbox-group-caption">Allowed network protocols</div>
    <div v-for="protocol in protocols" :key="protocol.value" class="checkbox-group-item">
      <Checkbox.Root
        :id="`${id}-${protocol.value}`"
        :value="protocol.value"
        as="button"
        native-button
        class="checkbox-group-checkbox"
      >
        <Checkbox.Indicator class="checkbox-group-indicator">
          <PhCheck :size="12" weight="bold" />
        </Checkbox.Indicator>
      </Checkbox.Root>
      <label :for="`${id}-${protocol.value}`">{{ protocol.label }}</label>
    </div>
  </CheckboxGroup>
</template>
