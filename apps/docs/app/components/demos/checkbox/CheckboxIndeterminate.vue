<script setup lang="ts">
import { Checkbox } from 'base-vui-core'
import { PhCheck, PhMinus } from '@phosphor-icons/vue'
import { computed, ref } from 'vue'

const files = ref([
  { name: 'invoice-0412.pdf', selected: true },
  { name: 'invoice-0413.pdf', selected: false },
  { name: 'invoice-0414.pdf', selected: true },
])

const selectedCount = computed(() => files.value.filter((file) => file.selected).length)
const allSelected = computed(() => selectedCount.value === files.value.length)
const someSelected = computed(() => selectedCount.value > 0 && !allSelected.value)

function selectAll(checked: boolean) {
  for (const file of files.value) file.selected = checked
}
</script>

<template>
  <div class="checkbox-list">
    <label class="checkbox-label checkbox-list-header">
      <Checkbox.Root
        :checked="allSelected"
        :indeterminate="someSelected"
        class="checkbox"
        @update:checked="selectAll"
      >
        <Checkbox.Indicator v-slot="{ indeterminate }" class="checkbox-indicator">
          <PhMinus v-if="indeterminate" :size="12" weight="bold" />
          <PhCheck v-else :size="12" weight="bold" />
        </Checkbox.Indicator>
      </Checkbox.Root>
      Select all
    </label>
    <label v-for="file in files" :key="file.name" class="checkbox-label">
      <Checkbox.Root v-model:checked="file.selected" class="checkbox">
        <Checkbox.Indicator class="checkbox-indicator">
          <PhCheck :size="12" weight="bold" />
        </Checkbox.Indicator>
      </Checkbox.Root>
      {{ file.name }}
    </label>
  </div>
  <p class="demo-readout">
    Selected:
    <output data-testid="selected-files">{{ selectedCount }} of {{ files.length }}</output>
  </p>
</template>
