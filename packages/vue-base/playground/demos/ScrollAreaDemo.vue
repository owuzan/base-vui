<script setup lang="ts">
import { ScrollArea } from 'base-vui-core'

const paragraphs = Array.from(
  { length: 12 },
  (_, i) =>
    `Paragraph ${i + 1}: Vernacular architecture is building done outside any academic tradition, and without professional guidance.`,
)
</script>

<template>
  <section class="demo-section">
    <h3>Vertical, with overflow edge fades</h3>
    <ScrollArea.Root class="area">
      <ScrollArea.Viewport class="viewport">
        <ScrollArea.Content class="content">
          <p v-for="text in paragraphs" :key="text">{{ text }}</p>
        </ScrollArea.Content>
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar class="scrollbar">
        <ScrollArea.Thumb class="thumb" />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>
  </section>
  <section class="demo-section">
    <h3>Both axes with corner, edge threshold 20px</h3>
    <ScrollArea.Root v-slot="{ cornerHidden }" class="area" :overflow-edge-threshold="20">
      <ScrollArea.Viewport class="viewport">
        <ScrollArea.Content>
          <div class="grid">
            <div v-for="n in 64" :key="n" class="cell">{{ n }}</div>
          </div>
        </ScrollArea.Content>
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar class="scrollbar">
        <ScrollArea.Thumb class="thumb" />
      </ScrollArea.Scrollbar>
      <ScrollArea.Scrollbar class="scrollbar" orientation="horizontal">
        <ScrollArea.Thumb class="thumb" />
      </ScrollArea.Scrollbar>
      <ScrollArea.Corner class="corner" />
      <small class="corner-state">cornerHidden: {{ cornerHidden }}</small>
    </ScrollArea.Root>
  </section>
</template>

<style scoped>
.area {
  width: 320px;
  height: 220px;
  border: 1px solid #d4d4d4;
  border-radius: 8px;
  overflow: hidden;
}
.viewport {
  height: 100%;
  outline: none;
  --fade: 32px;
  mask-image: linear-gradient(
    to bottom,
    transparent 0,
    #000 min(var(--fade), var(--scroll-area-overflow-y-start)),
    #000 calc(100% - min(var(--fade), var(--scroll-area-overflow-y-end))),
    transparent 100%
  );
}
.viewport:focus-visible {
  outline: 2px solid #6366f1;
  outline-offset: -2px;
}
.content {
  padding: 4px 20px 4px 12px;
}
.scrollbar {
  display: flex;
  padding: 2px;
  opacity: 0;
  transition: opacity 150ms;
}
.scrollbar[data-orientation='vertical'] {
  width: 10px;
}
.scrollbar[data-orientation='horizontal'] {
  height: 10px;
}
.scrollbar[data-hovering],
.scrollbar[data-scrolling] {
  opacity: 1;
}
.thumb {
  flex-shrink: 0;
  border-radius: 999px;
  background: #a3a3a3;
}
.thumb[data-orientation='vertical'] {
  width: 100%;
}
.thumb[data-orientation='horizontal'] {
  height: 100%;
}
.corner {
  background: #f5f5f5;
}
.grid {
  display: grid;
  grid-template-columns: repeat(8, 80px);
  gap: 8px;
  padding: 8px;
}
.cell {
  display: grid;
  place-items: center;
  height: 60px;
  border-radius: 6px;
  background: #eef2ff;
}
.corner-state {
  position: absolute;
  top: 4px;
  right: 16px;
  padding: 0 4px;
  font-size: 11px;
  background: rgb(255 255 255 / 0.85);
  pointer-events: none;
}
</style>
