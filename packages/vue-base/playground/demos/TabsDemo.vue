<script setup lang="ts">
import { ref } from 'vue'
import { Tabs } from 'base-vui-core'

const value = ref<unknown>('overview')
const tabs = [
  { value: 'overview', label: 'Overview' },
  { value: 'projects', label: 'Projects' },
  { value: 'account', label: 'Account settings' },
]
const lastDirection = ref('none')

function onValueChange(
  next: unknown,
  details: { cancel: () => void; activationDirection: string },
) {
  lastDirection.value = details.activationDirection
  if (next === 'account') details.cancel()
}
</script>

<template>
  <section class="demo-section">
    <h3>Horizontal (controlled), pre-hydration indicator, "Account" change canceled</h3>
    <p>value: {{ value }} (last activation direction: {{ lastDirection }})</p>
    <Tabs.Root v-model="value" class="tabs" @value-change="onValueChange">
      <Tabs.List class="list">
        <Tabs.Tab v-for="tab in tabs" :key="tab.value" :value="tab.value" class="tab">
          {{ tab.label }}
        </Tabs.Tab>
        <Tabs.Indicator class="indicator" render-before-hydration />
      </Tabs.List>
      <Tabs.Panel v-for="tab in tabs" :key="tab.value" :value="tab.value" class="panel">
        {{ tab.label }} panel
      </Tabs.Panel>
    </Tabs.Root>
  </section>
  <section class="demo-section">
    <h3>Vertical, activateOnFocus, keepMounted, disabled tab</h3>
    <Tabs.Root orientation="vertical" class="tabs vertical">
      <Tabs.List class="list" activate-on-focus>
        <Tabs.Tab :value="0" class="tab">First</Tabs.Tab>
        <Tabs.Tab :value="1" class="tab" disabled>Disabled</Tabs.Tab>
        <Tabs.Tab :value="2" class="tab">Third</Tabs.Tab>
        <Tabs.Indicator class="indicator" />
      </Tabs.List>
      <Tabs.Panel v-for="i in [0, 1, 2]" :key="i" :value="i" class="panel" keep-mounted>
        Panel {{ i }}
      </Tabs.Panel>
    </Tabs.Root>
  </section>
</template>

<style scoped>
.tabs.vertical {
  display: flex;
  gap: 16px;
}
.list {
  position: relative;
  display: flex;
  gap: 4px;
  border-bottom: 1px solid #d4d4d4;
}
.list[data-orientation='vertical'] {
  flex-direction: column;
  border-bottom: 0;
  border-right: 1px solid #d4d4d4;
}
.tab {
  padding: 8px 12px;
  border: 0;
  background: none;
  font: inherit;
  color: #737373;
  cursor: pointer;
}
.tab[data-active] {
  color: #1a1a1a;
}
.tab[data-disabled] {
  opacity: 0.4;
  cursor: not-allowed;
}
.tab:focus-visible {
  outline: 2px solid #6366f1;
}
.indicator {
  position: absolute;
  left: var(--active-tab-left);
  bottom: -1px;
  width: var(--active-tab-width);
  height: 2px;
  background: #4f46e5;
  transition:
    left 200ms,
    width 200ms;
}
.indicator[data-orientation='vertical'] {
  left: auto;
  right: -1px;
  top: var(--active-tab-top);
  bottom: auto;
  width: 2px;
  height: var(--active-tab-height);
  transition:
    top 200ms,
    height 200ms;
}
.panel {
  padding: 12px 4px;
  transition: opacity 150ms;
}
.panel[data-starting-style] {
  opacity: 0;
}
</style>
