<script setup lang="ts">
import { Autocomplete } from 'base-vui-core'
import { computed, ref } from 'vue'

const countries = [
  'Argentina',
  'Australia',
  'Austria',
  'Belgium',
  'Brazil',
  'Canada',
  'Chile',
  'China',
  'Colombia',
  'Denmark',
  'Egypt',
  'Finland',
  'France',
  'Germany',
  'Greece',
  'India',
  'Indonesia',
  'Ireland',
  'Italy',
  'Japan',
  'Kenya',
  'Mexico',
  'Morocco',
  'Netherlands',
  'New Zealand',
  'Nigeria',
  'Norway',
  'Poland',
  'Portugal',
  'South Africa',
  'South Korea',
  'Spain',
  'Sweden',
  'Switzerland',
  'Thailand',
  'Türkiye',
  'United Kingdom',
  'United States',
  'Vietnam',
]
const limit = 6

const query = ref('')
const { contains } = Autocomplete.useFilter({ sensitivity: 'base' })
const matches = computed(() => countries.filter((country) => contains(country, query.value)).length)
const hidden = computed(() => Math.max(0, matches.value - limit))
</script>

<template>
  <Autocomplete.Root v-model="query" :items="countries" :limit>
    <label class="field autocomplete-field">
      <span class="field-label">Country</span>
      <Autocomplete.Input class="input" placeholder="e.g. Norway" />
    </label>
    <Autocomplete.Portal>
      <Autocomplete.Positioner class="positioner" :side-offset="6">
        <Autocomplete.Popup class="popup autocomplete-popup">
          <Autocomplete.Empty class="autocomplete-empty">No countries found.</Autocomplete.Empty>
          <Autocomplete.List v-slot="{ item }" class="autocomplete-list">
            <Autocomplete.Item :value="item" class="popup-item">{{ item }}</Autocomplete.Item>
          </Autocomplete.List>
          <Autocomplete.Status class="autocomplete-status autocomplete-footer">
            <template v-if="hidden">
              {{ hidden }} more {{ hidden === 1 ? 'result' : 'results' }}. Keep typing to narrow
              down.
            </template>
          </Autocomplete.Status>
        </Autocomplete.Popup>
      </Autocomplete.Positioner>
    </Autocomplete.Portal>
  </Autocomplete.Root>
</template>
