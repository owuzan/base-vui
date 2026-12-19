<script setup lang="ts">
import { ref } from 'vue'
import { Listbox } from 'base-vui-core'

const songs = [
  { title: 'Billie Jean', value: 'billie-jean' },
  { title: 'Dancing Queen', value: 'dancing-queen' },
  { title: 'Hotel California', value: 'hotel-california' },
  { title: 'Heroes', value: 'heroes' },
  { title: 'Superstition', value: 'superstition' },
  { title: 'Respect', value: 'respect' },
]

const labels = ['Bug', 'Design', 'Docs', 'Performance', 'Question', 'Security']

const teams = [
  { name: 'Engineering', members: ['Alex Morgan', 'Sam Taylor', 'Jamie Wilson'] },
  { name: 'Design', members: ['Robin Chen', 'Casey Brown', 'Charlie Davis'] },
]

const song = ref<string | null>('billie-jean')
const selectedLabels = ref<string[]>(['Bug', 'Performance'])
const files = ref<string[]>(['billie-jean'])
const highlighted = ref<string>('none')
</script>

<template>
  <section class="demo-section">
    <h3>Single selection</h3>
    <Listbox.Root
      v-model="song"
      @item-highlighted="(value) => (highlighted = value == null ? 'none' : String(value))"
    >
      <div class="box">
        <Listbox.Label class="label">Songs</Listbox.Label>
        <Listbox.List class="list">
          <Listbox.Item v-for="s in songs" :key="s.value" :value="s.value" class="item">
            <Listbox.ItemIndicator class="indicator">✓</Listbox.ItemIndicator>
            <span>{{ s.title }}</span>
          </Listbox.Item>
          <Listbox.Item value="disabled" disabled class="item">Disabled song</Listbox.Item>
        </Listbox.List>
      </div>
    </Listbox.Root>
    <p data-testid="single-value">Value: {{ song ?? 'none' }}</p>
    <p data-testid="highlighted">Highlighted: {{ highlighted }}</p>
  </section>

  <section class="demo-section">
    <h3>Multiple selection</h3>
    <Listbox.Root v-model="selectedLabels" multiple>
      <div class="box">
        <Listbox.Label class="label">Labels</Listbox.Label>
        <Listbox.List class="list">
          <Listbox.Item v-for="label in labels" :key="label" :value="label" class="item">
            <Listbox.ItemIndicator keep-mounted class="indicator">✓</Listbox.ItemIndicator>
            <span>{{ label }}</span>
          </Listbox.Item>
        </Listbox.List>
      </div>
    </Listbox.Root>
    <p data-testid="multiple-value">Selected: {{ selectedLabels.join(', ') || 'none' }}</p>
  </section>

  <section class="demo-section">
    <h3>Opt-in multiple selection (activateOnFocus)</h3>
    <Listbox.Root v-model="files" multiple="opt-in" activate-on-focus>
      <div class="box">
        <Listbox.Label class="label"
          >Files ({{ files.length }} of {{ songs.length }})</Listbox.Label
        >
        <Listbox.List class="list">
          <Listbox.Item v-for="s in songs" :key="s.value" :value="s.value" class="item plain">
            {{ s.title }}
          </Listbox.Item>
        </Listbox.List>
      </div>
    </Listbox.Root>
    <p data-testid="opt-in-value">Selected: {{ files.join(', ') || 'none' }}</p>
  </section>

  <section class="demo-section">
    <h3>Grouped</h3>
    <Listbox.Root default-value="Sam Taylor">
      <div class="box">
        <Listbox.Label class="label">Assign to</Listbox.Label>
        <Listbox.List class="list">
          <Listbox.Group v-for="team in teams" :key="team.name" class="group">
            <Listbox.GroupLabel class="group-label">{{ team.name }}</Listbox.GroupLabel>
            <Listbox.Item v-for="member in team.members" :key="member" :value="member" class="item">
              <Listbox.ItemIndicator class="indicator">✓</Listbox.ItemIndicator>
              <span>{{ member }}</span>
            </Listbox.Item>
          </Listbox.Group>
        </Listbox.List>
      </div>
    </Listbox.Root>
  </section>

  <section class="demo-section">
    <h3>Horizontal</h3>
    <Listbox.Root orientation="horizontal" default-value="M">
      <Listbox.List aria-label="Size" class="list horizontal">
        <Listbox.Item
          v-for="size in ['S', 'M', 'L', 'XL']"
          :key="size"
          :value="size"
          class="item plain"
        >
          {{ size }}
        </Listbox.Item>
      </Listbox.List>
    </Listbox.Root>
  </section>
</template>

<style scoped>
.box {
  width: 16rem;
  border: 1px solid #171717;
  background: #fff;
}
.box:has([role='listbox']:focus-visible) {
  outline: 2px solid #171717;
  outline-offset: -1px;
}
.label {
  padding: 10px 14px;
  font-weight: 700;
  font-size: 14px;
  border-bottom: 1px solid #e5e5e5;
  cursor: default;
}
.list {
  max-height: 12rem;
  overflow-y: auto;
  outline: none;
}
.list.horizontal {
  display: flex;
  max-height: none;
  border: 1px solid #171717;
  width: max-content;
}
.item {
  display: grid;
  grid-template-columns: 1rem 1fr;
  align-items: center;
  gap: 10px;
  padding: 6px 14px;
  font-size: 14px;
  cursor: default;
  user-select: none;
  outline: 0;
}
.item.plain {
  display: block;
}
.horizontal .item {
  padding: 6px 12px;
}
.item:hover:not([data-selected]) {
  background: #f5f5f5;
}
.item[data-highlighted] {
  outline: 2px solid #171717;
  outline-offset: -2px;
}
.item[data-selected] {
  background: #171717;
  color: #fff;
}
.item[data-disabled] {
  color: #a3a3a3;
}
.indicator {
  grid-column: 1;
}
.indicator[hidden] {
  display: block;
  visibility: hidden;
}
.item > span {
  grid-column: 2;
}
.group-label {
  padding: 8px 14px;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  border-bottom: 1px solid #e5e5e5;
}
</style>
