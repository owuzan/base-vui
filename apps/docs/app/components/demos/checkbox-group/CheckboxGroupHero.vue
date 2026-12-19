<script setup lang="ts">
import { Checkbox, CheckboxGroup } from 'base-vui'
import { PhCheck } from '@phosphor-icons/vue'
import { useId } from 'vue'

const apples = [
  { value: 'fuji-apple', label: 'Fuji' },
  { value: 'gala-apple', label: 'Gala' },
  { value: 'granny-smith-apple', label: 'Granny Smith' },
]
const captionId = useId()
</script>

<template>
  <CheckboxGroup
    :aria-labelledby="captionId"
    :default-value="['fuji-apple']"
    class="checkbox-group"
  >
    <div :id="captionId" class="checkbox-group-caption">Apples</div>
    <label v-for="apple in apples" :key="apple.value" class="checkbox-group-item">
      <Checkbox.Root name="apple" :value="apple.value" class="checkbox-group-checkbox">
        <Checkbox.Indicator class="checkbox-group-indicator">
          <PhCheck :size="12" weight="bold" />
        </Checkbox.Indicator>
      </Checkbox.Root>
      {{ apple.label }}
    </label>
  </CheckboxGroup>
</template>
