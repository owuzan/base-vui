<script setup lang="ts">
import { Select } from '@owuzan/vue-base'

defineProps<{ label: string }>()
const model = defineModel<string | null>({ default: null })
const fruits = ['Apple', 'Banana', 'Cherry']
</script>

<template>
  <Select.Root v-model="model">
    <Select.Trigger :aria-label="label"><Select.Value :placeholder="label" /></Select.Trigger>
    <Select.Portal>
      <Select.Positioner>
        <Select.Popup>
          <Select.List>
            <Select.Item v-for="fruit in fruits" :key="fruit" :value="fruit">
              <Select.ItemText>{{ fruit }}</Select.ItemText>
            </Select.Item>
          </Select.List>
        </Select.Popup>
      </Select.Positioner>
    </Select.Portal>
  </Select.Root>
</template>
