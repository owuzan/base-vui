<script setup lang="ts">
import { Autocomplete, Combobox } from 'base-vui-core'

const fruits = ['Apple', 'Banana']
</script>

<template>
  <Autocomplete.Root :items="fruits">
    <Autocomplete.InputGroup>
      <Autocomplete.Input aria-label="Fruit" />
      <Autocomplete.Trigger aria-label="Show fruits" />
    </Autocomplete.InputGroup>
  </Autocomplete.Root>
  <Combobox.Root :items="fruits">
    <Combobox.Input aria-label="Fruit" />
    <Combobox.Trigger aria-label="Show fruits" />
  </Combobox.Root>
</template>
