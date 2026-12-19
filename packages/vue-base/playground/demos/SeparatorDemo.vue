<script setup lang="ts">
import { Separator } from 'base-vui-core'
</script>

<template>
  <section class="demo-section">
    <h3>Horizontal</h3>
    <p>Above</p>
    <Separator class="separator" />
    <p>Below</p>
  </section>
  <section class="demo-section">
    <h3>Vertical</h3>
    <div class="demo-row">
      <a href="#separator">Home</a>
      <Separator class="separator" orientation="vertical" />
      <a href="#separator">Pricing</a>
      <Separator class="separator" orientation="vertical" />
      <a href="#separator">Blog</a>
    </div>
  </section>
</template>

<style scoped>
.separator {
  background: #d4d4d4;
}
.separator[data-orientation='horizontal'] {
  height: 1px;
  width: 240px;
}
.separator[data-orientation='vertical'] {
  width: 1px;
  height: 20px;
}
</style>
