<script setup lang="ts">
import { Combobox } from 'base-vui-core'

const fruits = ['Apple', 'Banana', 'Cherry']
</script>

<template>
  <Combobox.Root :items="fruits">
    <Combobox.Label>Fruit</Combobox.Label>
    <Combobox.InputGroup>
      <Combobox.Input />
      <Combobox.Trigger aria-label="Show fruits" />
    </Combobox.InputGroup>
    <Combobox.Portal>
      <Combobox.Positioner>
        <Combobox.Popup>
          <Combobox.List v-slot="{ item }">
            <Combobox.Item :value="item">{{ item }}</Combobox.Item>
          </Combobox.List>
        </Combobox.Popup>
      </Combobox.Positioner>
    </Combobox.Portal>
  </Combobox.Root>
</template>
