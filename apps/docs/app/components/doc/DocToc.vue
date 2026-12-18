<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

export interface TocItem {
  id: string
  label: string
  depth?: 2 | 3
}

const props = defineProps<{ items: TocItem[] }>()
const active = ref(props.items[0]?.id)
let observer: IntersectionObserver | undefined

onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting)
      if (visible.length) active.value = visible[0]!.target.id
    },
    { rootMargin: '-80px 0px -70% 0px' },
  )
  for (const item of props.items) {
    const el = document.getElementById(item.id)
    if (el) observer.observe(el)
  }
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <nav class="toc" aria-label="On this page">
    <p class="toc-title">On this page</p>
    <ul class="toc-list">
      <li v-for="item in items" :key="item.id">
        <a
          :href="`#${item.id}`"
          class="toc-link"
          :data-depth="item.depth ?? 2"
          :data-active="active === item.id ? '' : undefined"
          @click="active = item.id"
        >
          {{ item.label }}
        </a>
      </li>
    </ul>
  </nav>
</template>
