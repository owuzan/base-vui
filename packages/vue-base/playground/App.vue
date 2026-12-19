<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { demos } from './demos'

const hash = ref(window.location.hash.slice(1))
const onHashChange = () => (hash.value = window.location.hash.slice(1))
window.addEventListener('hashchange', onHashChange)
onBeforeUnmount(() => window.removeEventListener('hashchange', onHashChange))

const current = computed(() => demos.find((demo) => demo.slug === hash.value) ?? demos[0])
</script>

<template>
  <div class="layout">
    <nav class="nav">
      <h1>base-vui</h1>
      <ul>
        <li v-for="demo in demos" :key="demo.slug">
          <a :href="`#${demo.slug}`" :aria-current="demo === current ? 'page' : undefined">
            {{ demo.name }}
          </a>
        </li>
      </ul>
    </nav>
    <main class="main">
      <template v-if="current">
        <h2>{{ current.name }}</h2>
        <component :is="current.component" :key="current.slug" />
      </template>
      <p v-else>
        No demos yet. Add one in <code>playground/demos/&lt;Component&gt;Demo.vue</code>.
      </p>
    </main>
  </div>
</template>
