<script setup lang="ts">
import { ref } from 'vue'
import { Autocomplete, type AutocompleteMode } from 'base-vui-core'

const tags = [
  { id: 't1', value: 'feature' },
  { id: 't2', value: 'fix' },
  { id: 't3', value: 'bug' },
  { id: 't4', value: 'docs' },
  { id: 'c1', value: 'component: autocomplete' },
  { id: 'c2', value: 'component: combobox' },
  { id: 'c3', value: 'component: dialog' },
  { id: 'c4', value: 'component: select' },
]
const modes: AutocompleteMode[] = ['list', 'both', 'inline', 'none']
const mode = ref<AutocompleteMode>('list')
const value = ref('')
const palette = [
  ['red', 'orange', 'yellow'],
  ['green', 'teal', 'blue'],
  ['indigo', 'violet'],
]
</script>

<template>
  <section class="demo-section">
    <h3>Search tags</h3>
    <div class="modes">
      <label v-for="m in modes" :key="m">
        <input v-model="mode" type="radio" name="autocomplete-mode" :value="m" /> {{ m }}
      </label>
    </div>
    <Autocomplete.Root v-model="value" :items="tags" :mode="mode" :limit="6">
      <label class="label">
        Tag
        <Autocomplete.InputGroup class="group">
          <Autocomplete.Input class="input" placeholder="e.g. feature" />
          <Autocomplete.Clear class="icon-btn" aria-label="Clear">×</Autocomplete.Clear>
        </Autocomplete.InputGroup>
      </label>
      <Autocomplete.Portal>
        <Autocomplete.Positioner :side-offset="4" class="positioner">
          <Autocomplete.Popup class="popup">
            <Autocomplete.Empty class="empty">No tags found.</Autocomplete.Empty>
            <Autocomplete.List v-slot="{ item }" class="list">
              <Autocomplete.Item :value="item" class="item">{{ item.value }}</Autocomplete.Item>
            </Autocomplete.List>
          </Autocomplete.Popup>
        </Autocomplete.Positioner>
      </Autocomplete.Portal>
    </Autocomplete.Root>
    <p class="hint">Value: {{ value || 'empty' }}</p>
  </section>

  <section class="demo-section">
    <h3>Auto highlight</h3>
    <Autocomplete.Root :items="tags" auto-highlight>
      <Autocomplete.Input
        class="input"
        aria-label="Quick search"
        placeholder="Type and press Enter"
      />
      <Autocomplete.Portal>
        <Autocomplete.Positioner :side-offset="4" class="positioner">
          <Autocomplete.Popup class="popup">
            <Autocomplete.List v-slot="{ item }" class="list">
              <Autocomplete.Item :value="item" class="item">{{ item.value }}</Autocomplete.Item>
            </Autocomplete.List>
          </Autocomplete.Popup>
        </Autocomplete.Positioner>
      </Autocomplete.Portal>
    </Autocomplete.Root>
  </section>

  <section class="demo-section">
    <h3>Grid</h3>
    <Autocomplete.Root grid>
      <Autocomplete.Input class="input" aria-label="Color" placeholder="Pick a color" />
      <Autocomplete.Portal>
        <Autocomplete.Positioner :side-offset="4" class="positioner">
          <Autocomplete.Popup class="popup">
            <Autocomplete.List class="list">
              <Autocomplete.Row v-for="row in palette" :key="row[0]" class="grid-row">
                <Autocomplete.Item v-for="color in row" :key="color" :value="color" class="item">
                  {{ color }}
                </Autocomplete.Item>
              </Autocomplete.Row>
            </Autocomplete.List>
          </Autocomplete.Popup>
        </Autocomplete.Positioner>
      </Autocomplete.Portal>
    </Autocomplete.Root>
  </section>
</template>

<style scoped>
.grid-row {
  display: flex;
  gap: 2px;
}
.modes {
  display: flex;
  gap: 12px;
  margin-bottom: 8px;
  font-size: 13px;
}
.label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 14px;
  font-weight: 600;
}
.group {
  display: inline-flex;
  align-items: center;
  width: 260px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  background: #fff;
}
.input {
  height: 28px;
  padding: 0 6px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  font: inherit;
  font-weight: normal;
}
.group .input {
  flex: 1;
  border: 0;
  outline: none;
}
.icon-btn {
  border: 0;
  background: none;
  cursor: pointer;
}
.popup {
  box-sizing: border-box;
  width: var(--anchor-width);
  max-height: min(300px, var(--available-height));
  overflow: auto;
  padding: 4px;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 8px 24px rgb(0 0 0 / 0.15);
}
.item {
  padding: 6px 8px;
  border-radius: 4px;
  cursor: default;
}
.item[data-highlighted] {
  background: #eef2ff;
}
.empty:not(:empty) {
  padding: 8px;
  color: #666;
}
.hint {
  color: #666;
  font-size: 13px;
}
</style>
