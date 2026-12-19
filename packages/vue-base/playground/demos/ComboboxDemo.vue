<script setup lang="ts">
import { defineComponent, h, ref, shallowRef } from 'vue'
import {
  Combobox,
  type ComboboxHighlightEventDetails,
  type ComboboxRootActions,
} from 'base-vui-core'

const fruits = ['Apple', 'Banana', 'Cherry', 'Grape', 'Lemon', 'Mango', 'Orange', 'Peach']
const groups = [
  { value: 'Fruits', items: ['Apple', 'Banana', 'Cherry'] },
  { value: 'Vegetables', items: ['Carrot', 'Leek', 'Pea'] },
]
const single = ref<string | null>(null)
const multiple = ref<string[]>(['Apple'])

const users = [
  { id: 'u1', name: 'Ada Lovelace' },
  { id: 'u2', name: 'Grace Hopper' },
  { id: 'u3', name: 'Linus Torvalds' },
  { id: 'u4', name: 'Margaret Hamilton' },
]
const userItems = Combobox.createItems(users, {
  getValue: (user) => user.id,
  getLabel: (user) => user.name,
})
const userId = ref<string | null>('u2')

const symbols = [
  ['α', 'β', 'γ', 'δ'],
  ['ε', 'ζ', 'η', 'θ'],
  ['ι', 'κ', 'λ', 'μ'],
  ['ν', 'ξ', 'ο'],
]

const ROW_HEIGHT = 30
interface Row {
  id: string
  name: string
}
const rows: Row[] = Array.from({ length: 5000 }, (_, index) => ({
  id: String(index + 1),
  name: `Item ${String(index + 1).padStart(4, '0')}`,
}))
const scroller = shallowRef<HTMLElement | null>(null)

// Minimal fixed-height windowing; a real app would use a virtualizer library.
const VirtualRows = defineComponent({
  setup() {
    const filtered = Combobox.useFilteredItems<Row>()
    const scrollTop = ref(0)
    return () => {
      const count = filtered.value.length
      const top = Math.min(scrollTop.value, count * ROW_HEIGHT)
      const start = Math.max(0, Math.floor(top / ROW_HEIGHT) - 5)
      const end = Math.min(count, start + 20)
      return h(
        'div',
        {
          ref: (el: unknown) => (scroller.value = el as HTMLElement | null),
          role: 'presentation',
          style: { maxHeight: '240px', overflow: 'auto' },
          onScroll: (event: Event) => (scrollTop.value = (event.target as HTMLElement).scrollTop),
        },
        h(
          'div',
          {
            role: 'presentation',
            style: { position: 'relative', height: `${count * ROW_HEIGHT}px` },
          },
          filtered.value.slice(start, end).map((row, offset) =>
            h(
              Combobox.Item,
              {
                key: row.id,
                value: row,
                index: start + offset,
                class: 'v-item',
                'aria-setsize': count,
                'aria-posinset': start + offset + 1,
                style: { top: `${(start + offset) * ROW_HEIGHT}px`, height: `${ROW_HEIGHT}px` },
              },
              () => row.name,
            ),
          ),
        ),
      )
    }
  },
})

function revealRow(_row: unknown, details: ComboboxHighlightEventDetails) {
  const el = scroller.value
  if (!el || details.index < 0 || details.reason === 'pointer') return
  const top = details.index * ROW_HEIGHT
  if (top < el.scrollTop) el.scrollTop = top
  else if (top + ROW_HEIGHT > el.scrollTop + el.clientHeight) {
    el.scrollTop = top + ROW_HEIGHT - el.clientHeight
  }
}

const actionsRoot = ref<ComboboxRootActions>()
function holdOnClose(open: boolean, details: { preventUnmountOnClose?: () => void }) {
  if (!open) details.preventUnmountOnClose?.()
}
</script>

<template>
  <section class="demo-section">
    <h3>Single</h3>
    <Combobox.Root v-model="single" :items="fruits">
      <label class="label" for="combobox-fruit">Fruit</label>
      <Combobox.InputGroup class="group">
        <Combobox.Input id="combobox-fruit" class="input" placeholder="e.g. Apple" />
        <Combobox.Clear class="icon-btn" aria-label="Clear">×</Combobox.Clear>
        <Combobox.Trigger class="icon-btn" aria-label="Open"><Combobox.Icon /></Combobox.Trigger>
      </Combobox.InputGroup>
      <Combobox.Portal>
        <Combobox.Positioner :side-offset="4">
          <Combobox.Popup class="popup">
            <Combobox.Empty class="empty">No fruits found.</Combobox.Empty>
            <Combobox.List v-slot="{ item }" class="list">
              <Combobox.Item :value="item" :disabled="item === 'Lemon'" class="item">
                <Combobox.ItemIndicator class="indicator">✓</Combobox.ItemIndicator>
                {{ item }}
              </Combobox.Item>
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
    <p class="hint">Value: {{ single ?? 'none' }}</p>
  </section>

  <section class="demo-section">
    <h3>Multiple with chips</h3>
    <Combobox.Root v-model="multiple" :items="fruits" multiple>
      <Combobox.Chips class="group chips" aria-label="Selected fruits">
        <Combobox.Value v-slot="{ value }">
          <Combobox.Chip v-for="v in value" :key="v" class="chip">
            {{ v }}
            <Combobox.ChipRemove class="chip-remove" :aria-label="`Remove ${v}`"
              >×</Combobox.ChipRemove
            >
          </Combobox.Chip>
        </Combobox.Value>
        <Combobox.Input class="input bare" aria-label="Fruits" placeholder="Add fruit" />
      </Combobox.Chips>
      <Combobox.Portal>
        <Combobox.Positioner :side-offset="4">
          <Combobox.Popup class="popup">
            <Combobox.Empty class="empty">No fruits found.</Combobox.Empty>
            <Combobox.List v-slot="{ item }" class="list">
              <Combobox.Item :value="item" class="item">
                <Combobox.ItemIndicator class="indicator">✓</Combobox.ItemIndicator>
                {{ item }}
              </Combobox.Item>
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
    <p class="hint">Value: {{ multiple.join(', ') || 'none' }}</p>
  </section>

  <section class="demo-section">
    <h3>Grouped</h3>
    <Combobox.Root :items="groups" auto-highlight>
      <Combobox.Input class="input" aria-label="Produce" placeholder="Search produce" />
      <Combobox.Portal>
        <Combobox.Positioner :side-offset="4" align="start">
          <Combobox.Popup class="popup">
            <Combobox.Empty class="empty">Nothing found.</Combobox.Empty>
            <Combobox.List v-slot="{ item: group }" class="list">
              <Combobox.Group :items="group.items">
                <Combobox.GroupLabel class="group-label">{{ group.value }}</Combobox.GroupLabel>
                <Combobox.Collection v-slot="{ item }">
                  <Combobox.Item :value="item" class="item">{{ item }}</Combobox.Item>
                </Combobox.Collection>
              </Combobox.Group>
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  </section>

  <section class="demo-section">
    <h3>Value selection with IDs (createItems)</h3>
    <Combobox.Root v-model="userId" :items="userItems">
      <Combobox.Input class="input" aria-label="User" placeholder="Search people" />
      <Combobox.Portal>
        <Combobox.Positioner :side-offset="4" align="start">
          <Combobox.Popup class="popup">
            <Combobox.Empty class="empty">Nobody found.</Combobox.Empty>
            <Combobox.List v-slot="{ item }" class="list">
              <Combobox.Item :value="item.id" class="item">
                <Combobox.ItemIndicator class="indicator">✓</Combobox.ItemIndicator>
                {{ item.name }}
              </Combobox.Item>
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
    <p class="hint">Selected id: {{ userId ?? 'none' }}</p>
  </section>

  <section class="demo-section">
    <h3>Grid (arrow keys move across rows and cells)</h3>
    <Combobox.Root grid>
      <Combobox.Input class="input" aria-label="Symbol" placeholder="Pick a symbol" />
      <Combobox.Portal>
        <Combobox.Positioner :side-offset="4" align="start">
          <Combobox.Popup class="popup">
            <Combobox.List class="grid">
              <Combobox.Row v-for="row in symbols" :key="row[0]" class="grid-row">
                <Combobox.Item v-for="symbol in row" :key="symbol" :value="symbol" class="cell">
                  {{ symbol }}
                </Combobox.Item>
              </Combobox.Row>
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  </section>

  <section class="demo-section">
    <h3>Virtualized (5,000 items)</h3>
    <Combobox.Root
      virtualized
      :items="rows"
      :item-to-string-label="(row: Row) => row.name"
      @item-highlighted="revealRow"
    >
      <Combobox.Input class="input" aria-label="Item" placeholder="Search 5,000 items" />
      <Combobox.Portal>
        <Combobox.Positioner :side-offset="4" align="start">
          <Combobox.Popup class="popup">
            <Combobox.Empty class="empty">No items found.</Combobox.Empty>
            <Combobox.List class="list"><VirtualRows /></Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  </section>

  <section class="demo-section">
    <h3>Imperative actions (preventUnmountOnClose)</h3>
    <Combobox.Root ref="actionsRoot" :items="fruits" @open-change="holdOnClose">
      <Combobox.Input class="input" aria-label="Held fruit" placeholder="Open, then close" />
      <Combobox.Portal>
        <Combobox.Positioner :side-offset="4" align="start">
          <Combobox.Popup class="popup">
            <Combobox.List v-slot="{ item }" class="list">
              <Combobox.Item :value="item" class="item">{{ item }}</Combobox.Item>
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
    <button type="button" @click="actionsRoot?.close()">close()</button>
    <button type="button" @click="actionsRoot?.unmount()">unmount()</button>
    <p class="hint">Closing keeps the popup mounted (data-closed) until unmount() is called.</p>
  </section>

  <section class="demo-section">
    <h3>Input inside popup</h3>
    <Combobox.Root :items="fruits">
      <Combobox.Label class="label">Fruit</Combobox.Label>
      <Combobox.Trigger class="trigger">
        <Combobox.Value placeholder="Select a fruit" />
        <Combobox.Icon />
      </Combobox.Trigger>
      <Combobox.Portal>
        <Combobox.Positioner :side-offset="4" align="start">
          <Combobox.Popup class="popup">
            <Combobox.Input class="input" aria-label="Search fruits" placeholder="Search" />
            <Combobox.Empty class="empty">No fruits found.</Combobox.Empty>
            <Combobox.List v-slot="{ item }" class="list">
              <Combobox.Item :value="item" class="item">{{ item }}</Combobox.Item>
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  </section>
</template>

<style scoped>
.label {
  display: block;
  margin-bottom: 4px;
  font-size: 14px;
  font-weight: 600;
}
.group {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 260px;
  padding: 2px 4px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  background: #fff;
}
.group[data-focused],
.group:focus-within {
  outline: 2px solid #6366f1;
}
.chips {
  flex-wrap: wrap;
  max-width: 360px;
}
.input {
  height: 28px;
  padding: 0 6px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  font: inherit;
}
.group .input,
.input.bare {
  flex: 1;
  border: 0;
  outline: none;
}
.icon-btn,
.chip-remove {
  border: 0;
  background: none;
  cursor: pointer;
}
.trigger {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  height: 32px;
  padding: 0 10px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  background: #fff;
}
.trigger[data-placeholder] {
  color: #888;
}
.chip {
  display: inline-flex;
  align-items: center;
  padding: 0 4px 0 8px;
  border-radius: 999px;
  background: #eef2ff;
  font-size: 13px;
}
.chip:focus {
  outline: 2px solid #6366f1;
}
.popup {
  box-sizing: border-box;
  width: var(--anchor-width);
  min-width: 200px;
  max-height: min(300px, var(--available-height));
  overflow: auto;
  padding: 4px;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 8px 24px rgb(0 0 0 / 0.15);
  transform-origin: var(--transform-origin);
  transition:
    opacity 120ms,
    transform 120ms;
}
.popup[data-starting-style],
.popup[data-ending-style] {
  opacity: 0;
  transform: scale(0.96);
}
.item {
  display: flex;
  gap: 6px;
  align-items: center;
  padding: 6px 8px;
  border-radius: 4px;
  cursor: default;
}
.item[data-highlighted] {
  background: #eef2ff;
}
.item[data-disabled] {
  opacity: 0.5;
}
.indicator {
  width: 12px;
}
.group-label {
  padding: 6px 8px 2px;
  color: #666;
  font-size: 12px;
  text-transform: uppercase;
}
.empty:not(:empty) {
  padding: 8px;
  color: #666;
}
.hint {
  color: #666;
  font-size: 13px;
}
.grid {
  display: grid;
  gap: 2px;
}
.grid-row {
  display: flex;
  gap: 2px;
}
.cell {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 4px;
}
.cell[data-highlighted] {
  background: #eef2ff;
}
.popup :deep(.v-item) {
  position: absolute;
  right: 0;
  left: 0;
  box-sizing: border-box;
  padding: 6px 8px;
}
.popup :deep(.v-item[data-highlighted]) {
  background: #eef2ff;
}
.popup[data-closed] {
  opacity: 0.4;
}
</style>
