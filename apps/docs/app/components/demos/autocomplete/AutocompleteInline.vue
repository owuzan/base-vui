<script setup lang="ts">
import { Autocomplete } from 'base-vui'

const languages = [
  'JavaScript',
  'TypeScript',
  'Python',
  'Rust',
  'Go',
  'Kotlin',
  'Swift',
  'Ruby',
  'Elixir',
  'Haskell',
]
</script>

<template>
  <Autocomplete.Root :items="languages" mode="both">
    <label class="field autocomplete-field">
      <span class="field-label">Language</span>
      <Autocomplete.Input class="input" placeholder="e.g. TypeScript" />
    </label>
    <Autocomplete.Portal>
      <Autocomplete.Positioner class="positioner" :side-offset="6">
        <Autocomplete.Popup class="popup autocomplete-popup">
          <Autocomplete.List v-slot="{ item }" class="autocomplete-list">
            <Autocomplete.Item :value="item" class="popup-item">{{ item }}</Autocomplete.Item>
          </Autocomplete.List>
        </Autocomplete.Popup>
      </Autocomplete.Positioner>
    </Autocomplete.Portal>
  </Autocomplete.Root>
</template>
