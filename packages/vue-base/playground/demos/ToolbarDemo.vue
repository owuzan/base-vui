<script setup lang="ts">
import { ref } from 'vue'
import { Toggle, ToggleGroup, Toolbar } from 'base-vui-core'

const align = ref(['left'])
const search = ref('')
const log = ref('')
const vertical = ref(false)
</script>

<template>
  <section class="demo-section">
    <h3>Editor toolbar</h3>
    <label><input v-model="vertical" type="checkbox" /> vertical</label>
    <Toolbar.Root
      class="toolbar"
      aria-label="Editor"
      :orientation="vertical ? 'vertical' : 'horizontal'"
    >
      <ToggleGroup v-model="align" class="group" aria-label="Alignment">
        <Toolbar.Button as-child value="left"><Toggle class="item">Left</Toggle></Toolbar.Button>
        <Toolbar.Button as-child value="center">
          <Toggle class="item">Center</Toggle>
        </Toolbar.Button>
        <Toolbar.Button as-child value="right"><Toggle class="item">Right</Toggle></Toolbar.Button>
      </ToggleGroup>
      <Toolbar.Separator class="separator" />
      <Toolbar.Group class="group" aria-label="Actions">
        <Toolbar.Button class="item" @click="log = 'Copied'">Copy</Toolbar.Button>
        <Toolbar.Button class="item" disabled>Paste</Toolbar.Button>
      </Toolbar.Group>
      <Toolbar.Separator class="separator" />
      <Toolbar.Link class="item" href="#toolbar">Help</Toolbar.Link>
      <Toolbar.Input v-model="search" class="input" placeholder="Search" aria-label="Search" />
    </Toolbar.Root>
    <p>align: {{ align }} · search: {{ search }} · {{ log }}</p>
  </section>
  <section class="demo-section">
    <h3>Disabled toolbar</h3>
    <Toolbar.Root class="toolbar" disabled aria-label="Disabled">
      <Toolbar.Button class="item">One</Toolbar.Button>
      <Toolbar.Button class="item">Two</Toolbar.Button>
    </Toolbar.Root>
  </section>
</template>

<style scoped>
.toolbar {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  background: #fff;
}
.toolbar[data-orientation='vertical'] {
  flex-direction: column;
  align-items: stretch;
}
.group {
  display: flex;
  gap: 2px;
}
.toolbar[data-orientation='vertical'] .group {
  flex-direction: column;
}
.item {
  display: inline-flex;
  align-items: center;
  height: 32px;
  padding: 0 10px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-decoration: none;
  cursor: pointer;
}
.item:hover {
  background: #f5f5f5;
}
.item:focus-visible,
.input:focus-visible {
  outline: 2px solid #6366f1;
}
.item[data-pressed] {
  background: #eef2ff;
  color: #3730a3;
}
.item[data-disabled] {
  opacity: 0.5;
  cursor: not-allowed;
}
.separator[data-orientation='vertical'] {
  width: 1px;
  align-self: stretch;
  background: #e5e5e5;
}
.separator[data-orientation='horizontal'] {
  height: 1px;
  background: #e5e5e5;
}
.input {
  height: 28px;
  padding: 0 8px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  font: inherit;
}
</style>
