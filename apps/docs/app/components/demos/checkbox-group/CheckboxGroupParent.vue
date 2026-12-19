<script setup lang="ts">
import { Checkbox, CheckboxGroup } from 'base-vui'
import { PhCheck, PhMinus } from '@phosphor-icons/vue'
import { ref, useId } from 'vue'

const apples = [
  { value: 'fuji-apple', label: 'Fuji' },
  { value: 'gala-apple', label: 'Gala' },
  { value: 'granny-smith-apple', label: 'Granny Smith' },
]
const allApples = apples.map((apple) => apple.value)
const selected = ref<string[]>(['gala-apple'])
const parentId = useId()
</script>

<template>
  <div class="checkbox-group-demo">
    <CheckboxGroup
      v-model="selected"
      :all-values="allApples"
      :aria-labelledby="parentId"
      class="checkbox-group checkbox-group-tree"
    >
      <label :id="parentId" class="checkbox-group-item checkbox-group-parent">
        <Checkbox.Root parent class="checkbox-group-checkbox">
          <Checkbox.Indicator v-slot="{ indeterminate }" class="checkbox-group-indicator">
            <PhMinus v-if="indeterminate" :size="12" weight="bold" />
            <PhCheck v-else :size="12" weight="bold" />
          </Checkbox.Indicator>
        </Checkbox.Root>
        Apples
      </label>
      <label v-for="apple in apples" :key="apple.value" class="checkbox-group-item">
        <Checkbox.Root :value="apple.value" class="checkbox-group-checkbox">
          <Checkbox.Indicator class="checkbox-group-indicator">
            <PhCheck :size="12" weight="bold" />
          </Checkbox.Indicator>
        </Checkbox.Root>
        {{ apple.label }}
      </label>
    </CheckboxGroup>
    <p class="demo-readout">
      Selected: <output data-testid="apples">{{ selected.join(', ') || 'none' }}</output>
    </p>
  </div>
</template>
