<script setup lang="ts">
import { ref } from 'vue'
import { Accordion } from 'base-vui-core'

const value = ref<unknown[]>(['one'])
const items = [
  { value: 'one', title: 'What is Base UI?', body: 'A library of unstyled UI components.' },
  { value: 'two', title: 'How do I get started?', body: 'Install the package and import parts.' },
  { value: 'three', title: 'Can I use it for my project?', body: 'Of course, it is open source.' },
]

function keepOneOpen(next: unknown[], details: { cancel: () => void }) {
  if (next.length === 0) details.cancel()
}
</script>

<template>
  <section class="demo-section">
    <h3>Single (controlled), closing the last item is canceled</h3>
    <p>value: {{ value }}</p>
    <Accordion.Root v-model="value" class="accordion" @value-change="keepOneOpen">
      <Accordion.Item v-for="item in items" :key="item.value" :value="item.value" class="item">
        <Accordion.Header class="header">
          <Accordion.Trigger class="trigger">{{ item.title }}</Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Panel class="panel">
          <div class="content">{{ item.body }}</div>
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion.Root>
  </section>
  <section class="demo-section">
    <h3>Multiple, hiddenUntilFound, disabled item</h3>
    <Accordion.Root multiple hidden-until-found class="accordion">
      <Accordion.Item v-for="(item, i) in items" :key="item.value" :disabled="i === 1" class="item">
        <Accordion.Header class="header">
          <Accordion.Trigger class="trigger">{{ item.title }}</Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Panel class="panel">
          <div class="content">{{ item.body }}</div>
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion.Root>
  </section>
  <section class="demo-section">
    <h3>Horizontal orientation</h3>
    <Accordion.Root orientation="horizontal" :loop-focus="false" class="accordion horizontal">
      <Accordion.Item v-for="item in items" :key="item.value" class="item">
        <Accordion.Header class="header">
          <Accordion.Trigger class="trigger">{{ item.value }}</Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Panel class="panel">
          <div class="content">{{ item.body }}</div>
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion.Root>
  </section>
</template>

<style scoped>
.accordion {
  width: 360px;
  border-top: 1px solid #d4d4d4;
}
.accordion.horizontal {
  display: flex;
  width: auto;
  gap: 8px;
  border: 0;
}
.item {
  border-bottom: 1px solid #d4d4d4;
}
.header {
  margin: 0;
}
.trigger {
  display: flex;
  width: 100%;
  justify-content: space-between;
  padding: 10px 4px;
  border: 0;
  background: none;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.trigger::after {
  content: '+';
  transition: transform 150ms;
}
.trigger[data-panel-open]::after {
  transform: rotate(45deg);
}
.trigger[data-disabled] {
  opacity: 0.5;
  cursor: not-allowed;
}
.trigger:focus-visible {
  outline: 2px solid #6366f1;
}
.panel {
  overflow: hidden;
  height: var(--accordion-panel-height);
  transition: height 200ms ease-out;
}
.panel[data-starting-style],
.panel[data-ending-style] {
  height: 0;
}
.content {
  padding: 0 4px 10px;
  color: #525252;
}
</style>
