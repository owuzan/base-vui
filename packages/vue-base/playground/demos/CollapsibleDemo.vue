<script setup lang="ts">
import { ref } from 'vue'
import { Collapsible } from 'base-vui-core'

const open = ref(false)
</script>

<template>
  <section class="demo-section">
    <h3>Animated (uncontrolled)</h3>
    <Collapsible.Root class="collapsible">
      <Collapsible.Trigger class="trigger">Recovery keys</Collapsible.Trigger>
      <Collapsible.Panel class="panel">
        <div class="content">
          <div>alien-bean-pasta</div>
          <div>wild-irish-burrito</div>
          <div>horse-battery-staple</div>
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  </section>
  <section class="demo-section">
    <h3>Controlled, keepMounted</h3>
    <p>open: {{ open }}</p>
    <Collapsible.Root v-model:open="open" class="collapsible">
      <Collapsible.Trigger class="trigger">Toggle</Collapsible.Trigger>
      <Collapsible.Panel class="panel" keep-mounted>
        <div class="content">Kept in the DOM while closed.</div>
      </Collapsible.Panel>
    </Collapsible.Root>
  </section>
  <section class="demo-section">
    <h3>hiddenUntilFound (try Ctrl/Cmd+F "searchable")</h3>
    <Collapsible.Root class="collapsible">
      <Collapsible.Trigger class="trigger">Hidden until found</Collapsible.Trigger>
      <Collapsible.Panel class="panel" hidden-until-found>
        <div class="content">This searchable text opens the panel.</div>
      </Collapsible.Panel>
    </Collapsible.Root>
  </section>
  <section class="demo-section">
    <h3>Disabled</h3>
    <Collapsible.Root class="collapsible" disabled>
      <Collapsible.Trigger class="trigger">Disabled</Collapsible.Trigger>
      <Collapsible.Panel class="panel"><div class="content">Never shown</div></Collapsible.Panel>
    </Collapsible.Root>
  </section>
</template>

<style scoped>
.collapsible {
  width: 280px;
}
.trigger {
  display: flex;
  width: 100%;
  justify-content: space-between;
  padding: 8px 12px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  background: #fff;
  font: inherit;
  cursor: pointer;
}
.trigger::after {
  content: '+';
}
.trigger[data-panel-open]::after {
  content: '−';
}
.trigger[data-disabled] {
  opacity: 0.5;
  cursor: not-allowed;
}
.panel {
  overflow: hidden;
  height: var(--collapsible-panel-height);
  transition: height 200ms ease-out;
}
.panel[data-starting-style],
.panel[data-ending-style] {
  height: 0;
}
.content {
  padding: 8px 12px;
}
</style>
