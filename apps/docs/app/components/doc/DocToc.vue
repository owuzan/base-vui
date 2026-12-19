<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

export interface TocItem {
  id: string
  label: string
  depth?: 2 | 3
}

const props = defineProps<{ items: TocItem[] }>()
const active = ref(props.items[0]?.id)
let frame = 0

// The active entry is the last heading that has scrolled past the sticky header.
function update() {
  frame = 0
  let current = props.items[0]?.id
  for (const item of props.items) {
    const el = document.getElementById(item.id)
    if (el && el.getBoundingClientRect().top < 120) current = item.id
  }
  const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 2
  active.value = atBottom ? props.items.at(-1)?.id : current
}

function schedule() {
  frame ||= requestAnimationFrame(update)
}

onMounted(() => {
  addEventListener('scroll', schedule, { passive: true })
  update()
})

onBeforeUnmount(() => {
  removeEventListener('scroll', schedule)
  cancelAnimationFrame(frame)
})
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
          :aria-current="active === item.id ? 'location' : undefined"
        >
          {{ item.label }}
        </a>
      </li>
    </ul>
  </nav>
</template>
