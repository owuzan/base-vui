<script setup lang="ts">
import { Combobox, ScrollArea, type ComboboxChangeEventDetails } from 'base-vui-core'
import { PhCheck, PhCircleNotch, PhX } from '@phosphor-icons/vue'
import { computed, ref } from 'vue'

interface Package {
  value: string
  label: string
  description: string
}

const registry: Package[] = [
  { value: 'vue', label: 'vue', description: 'The progressive JavaScript framework' },
  { value: 'vue-router', label: 'vue-router', description: 'Official router for Vue' },
  { value: 'pinia', label: 'pinia', description: 'Intuitive, type safe stores for Vue' },
  { value: 'vite', label: 'vite', description: 'Next generation frontend tooling' },
  { value: 'vitest', label: 'vitest', description: 'A Vite-native testing framework' },
  { value: 'vueuse', label: '@vueuse/core', description: 'Collection of Vue composables' },
  { value: 'nuxt', label: 'nuxt', description: 'The full-stack Vue framework' },
  { value: 'zod', label: 'zod', description: 'TypeScript-first schema validation' },
  { value: 'date-fns', label: 'date-fns', description: 'Modern JavaScript date utilities' },
  {
    value: 'floating-ui',
    label: '@floating-ui/dom',
    description: 'Positioning for floating elements',
  },
  { value: 'prettier', label: 'prettier', description: 'An opinionated code formatter' },
  { value: 'eslint', label: 'eslint', description: 'Find and fix problems in your code' },
  { value: 'typescript', label: 'typescript', description: 'JavaScript with syntax for types' },
  { value: 'playwright', label: 'playwright', description: 'End-to-end testing for the web' },
]

function searchPackages(query: string) {
  const needle = query.trim().toLowerCase()
  return new Promise<Package[]>((resolve) => {
    setTimeout(() => {
      resolve(
        registry.filter(
          (pkg) => pkg.label.includes(needle) || pkg.description.toLowerCase().includes(needle),
        ),
      )
    }, 500)
  })
}

const selected = ref<Package | null>(null)
const query = ref('')
const results = ref<Package[]>([])
const loading = ref(false)
let latestRequest = 0

const items = computed(() =>
  selected.value && !results.value.includes(selected.value)
    ? [selected.value, ...results.value]
    : results.value,
)

async function onQueryChange(value: string, details: ComboboxChangeEventDetails) {
  if (details.reason !== 'input-change') return
  const request = ++latestRequest
  if (!value.trim()) {
    results.value = []
    loading.value = false
    return
  }
  loading.value = true
  const found = await searchPackages(value)
  if (request !== latestRequest) return
  results.value = found
  loading.value = false
}
</script>

<template>
  <Combobox.Root
    v-model="selected"
    v-model:input-value="query"
    :items="items"
    :filter="null"
    @input-value-change="onQueryChange"
  >
    <div class="combobox-field">
      <Combobox.Label class="field-label">Package</Combobox.Label>
      <Combobox.InputGroup class="input-group">
        <Combobox.Input class="input-group-control" placeholder="Search the registry" />
        <Combobox.Clear class="input-group-action" aria-label="Clear package">
          <PhX :size="14" />
        </Combobox.Clear>
      </Combobox.InputGroup>
    </div>
    <Combobox.Portal>
      <Combobox.Positioner class="positioner" :side-offset="4">
        <Combobox.Popup class="popup combobox-popup">
          <Combobox.Status class="combobox-status">
            <template v-if="loading">
              <PhCircleNotch :size="14" class="combobox-spinner" aria-hidden="true" />
              Searching…
            </template>
            <template v-else-if="!query.trim()">Start typing to search packages.</template>
            <template v-else-if="results.length === 0">No packages match “{{ query }}”.</template>
          </Combobox.Status>
          <ScrollArea.Root class="scroll-area combobox-scroll">
            <ScrollArea.Viewport class="scroll-area-viewport combobox-viewport">
              <Combobox.List v-slot="{ item }" class="combobox-list">
                <Combobox.Item :value="item" class="popup-item">
                  <span class="combobox-item-text">
                    {{ item.label }}
                    <span class="combobox-item-description">{{ item.description }}</span>
                  </span>
                  <Combobox.ItemIndicator class="popup-item-indicator">
                    <PhCheck :size="16" />
                  </Combobox.ItemIndicator>
                </Combobox.Item>
              </Combobox.List>
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar class="scrollbar">
              <ScrollArea.Thumb class="scrollbar-thumb" />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>
        </Combobox.Popup>
      </Combobox.Positioner>
    </Combobox.Portal>
  </Combobox.Root>
  <p class="demo-readout">
    Value: <output data-testid="package">{{ selected?.value ?? 'null' }}</output>
  </p>
</template>
